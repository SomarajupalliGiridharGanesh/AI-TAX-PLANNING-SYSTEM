import { HairlineLoader } from '../components/ui/HairlineLoader';
import NightSceneBacklit from '../components/ui/NightSceneBacklit';
import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, FileText, Mic, MicOff, Plus, RotateCcw, UserRound, X } from 'lucide-react';
import { formatINR } from '../lib/format';
import { advisorService } from '../services/api';
import type { AdvisorMessage, AppRoute, DemoUser, TaxComparisonResult, TaxFormState } from '../types/tax';

interface AdvisorPageProps {
  form: TaxFormState;
  result: TaxComparisonResult;
  user: DemoUser | null;
  onNavigate: (route: AppRoute) => void;
}
type Attachment = { id: string; name: string; type: string; url: string };
type SpeechResult = { isFinal: boolean; 0: { transcript: string } };
type SpeechEvent = { resultIndex: number; results: ArrayLike<SpeechResult> };
type Recognition = {
  continuous: boolean; interimResults: boolean; lang: string;
  onresult: ((event: SpeechEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: (track?: MediaStreamTrack) => void;
  stop: () => void;
};
type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};
const prompts = ['How are you?', 'Explain my tax comparison', 'Explain my deductions'];

export function AdvisorPage({ form, result, user }: AdvisorPageProps) {
  const [messages, setMessages] = useState<AdvisorMessage[]>([]);
  const [input, setInput] = useState('');
  const [files, setFiles] = useState<Attachment[]>([]);
  const [sentFiles, setSentFiles] = useState<Record<string, Attachment[]>>({});
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [notice, setNotice] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const recognition = useRef<Recognition | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const urls = useRef<string[]>([]);
  const mounted = useRef(true);
  const releaseMic = () => {
    stream.current?.getTracks().forEach(track => track.stop());
    stream.current = null;
    recognition.current = null;
  };
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      recognition.current?.stop();
      stream.current?.getTracks().forEach(track => track.stop());
      urls.current.forEach(url => URL.revokeObjectURL(url));
    };
  }, []);
  useEffect(() => { end.current?.scrollIntoView({behavior: 'smooth', block: 'nearest'}); }, [messages, loading]);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const next: Attachment[] = [];
    for (const file of Array.from(list)) {
      if (file.size > 10 * 1024 * 1024) { setNotice('Please choose files smaller than 10 MB.'); continue; }
      const url = URL.createObjectURL(file);
      urls.current.push(url);
      next.push({ id: crypto.randomUUID(), name: file.name, type: file.type, url });
    }
    setFiles(prev => [...prev, ...next]);
    if (fileInput.current) fileInput.current.value = '';
  };
  const toggleMic = async () => {
    if (recognition.current) { recognition.current.stop(); return; }
    const Speech = (window as SpeechWindow).SpeechRecognition || (window as SpeechWindow).webkitSpeechRecognition;
    if (!Speech || !navigator.mediaDevices?.getUserMedia) {
      setNotice('Voice input is unavailable in this browser. Try a supported browser or type your question.');
      return;
    }
    setNotice('');
    try {
      const mic = await navigator.mediaDevices.getUserMedia({
        audio: { noiseSuppression: true, echoCancellation: true, autoGainControl: true }
      });
      if (!mounted.current) { mic.getTracks().forEach(t => t.stop()); return; }
      stream.current = mic;
      const rec = new Speech();
      recognition.current = rec;
      rec.lang = 'en-IN';
      rec.continuous = false;
      rec.interimResults = false;
      rec.onresult = (event) => {
        let text = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) text += event.results[i][0].transcript;
        }
        if (text) setInput(prev => (prev + ' ' + text).trim());
      };
      rec.onerror = () => { setNotice('Voice input could not complete. Check microphone permission or type your question.'); };
      rec.onend = () => { releaseMic(); if (mounted.current) setListening(false); };
      setListening(true);
      try { rec.start(mic.getAudioTracks()[0]); }
      catch { rec.start(); setNotice('This browser uses its own microphone processing for speech recognition.'); }
    } catch {
      releaseMic(); setListening(false);
      setNotice('Microphone access is unavailable. Check your browser permissions.');
    }
  };
  const send = async (raw: string) => {
    const question = raw.trim();
    if ((!question && !files.length) || loading) return;
    const id = crypto.randomUUID();
    const attachments = files;
    const content = question || 'Attached files';
    setMessages(prev => [...prev, {id, role: 'user', content, timestamp: new Date().toISOString(), isSimulated: false}]);
    if (attachments.length) setSentFiles(prev => ({...prev, [id]: attachments}));
    setFiles([]); setInput(''); setLoading(true);
    try {
      const response = await advisorService.sendMessage(question || 'Explain my tax comparison.', form, result);
      if (mounted.current) setMessages(prev => [...prev, response.data]);
    } catch {
      if (mounted.current) setMessages(prev => [...prev, {id: crypto.randomUUID(), role: 'assistant',
        content: 'The advisor could not respond. Please try again.', timestamp: new Date().toISOString(), isSimulated: true, isError: true}]);
    } finally { if (mounted.current) setLoading(false); }
  };
  const preview = (file: Attachment) => <div key={file.id} className="advisor-file">
    {file.type.startsWith('image/') ? <img src={file.url} alt={file.name} /> :
      file.type.startsWith('audio/') ? <audio controls src={file.url} /> : <FileText size={16} />}
    <span>{file.name}</span>
  </div>;

  return <div className="advisor-chat">
    <div className="advisor-art" aria-hidden="true">
      <NightSceneBacklit background="#071326" blossomColor="#69a2ff" direction="left" glow={75}
        petals={40} wind={20} speed={55} scale={90} advanced={{flowers: 4000, grain: 2}} />
    </div>
    <div className="advisor-window">
      <div className="advisor-history" aria-live="polite">
        {messages.length > 0 && <button type="button" className="advisor-clear-chat" aria-label="Clear chat" title="Clear chat" disabled={loading} onClick={() => {setMessages([]); setSentFiles({}); setNotice('');}}><RotateCcw size={17} /></button>}
        {messages.length === 0 && <div className="advisor-welcome">
          <img src="/fia-logo.png" alt="" /><h3>How can FIA help you today?</h3>
          <p>Your current new regime estimate is {formatINR(result.newRegime.finalTaxLiability)}.</p>
          <div className="advisor-prompts">{prompts.map(p => <button key={p} onClick={() => void send(p)}>{p}</button>)}</div>
        </div>}
        {messages.map(msg => <div className={`advisor-message ${msg.role === 'user' ? 'advisor-user-message' : 'advisor-fia-message'}`} key={msg.id}>
          <div className={msg.role === 'user' ? 'advisor-avatar user-avatar' : 'advisor-avatar'}>
            {msg.role === 'user' ? (user?.name ? user.name.charAt(0).toUpperCase() : <UserRound size={18} />) : <img src="/fia-logo.png" alt="FIA" />}
          </div>
          <div className="advisor-message-body"><strong>{msg.role === 'user' ? (user?.name || 'You') : 'Gani'}</strong>
            <p>{msg.content}</p>
            {msg.sources && msg.sources.length > 0 && <div className="advisor-sources">
              <span>Sources</span>{msg.sources.map(source => <a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.title}</a>)}
            </div>}{sentFiles[msg.id]?.map(preview)}
          </div>
        </div>)}
        {loading && <HairlineLoader label="FIA is preparing a response" />}
        <div ref={end} />
      </div>
      <div className="advisor-compose">
        {listening && <p role="status" className="advisor-status">Listening… tap the microphone to stop.</p>}
        {notice && <p role="status" className="advisor-status">{notice}</p>}
        <form onSubmit={e => {e.preventDefault(); void send(input);}}>
          <textarea aria-label="Message Gani" placeholder="Ask Gani about your tax calculation…" value={input}
            onChange={e => setInput(e.target.value)} rows={2}
            onKeyDown={e => {if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {e.preventDefault(); void send(input);}}} />
          {files.length > 0 && <div className="advisor-attachments">{files.map(f => <div key={f.id}>{preview(f)}
            <button type="button" aria-label={'Remove ' + f.name} onClick={() => setFiles(prev => prev.filter(x => x.id !== f.id))}><X size={14} /></button></div>)}</div>}
          <div className="advisor-tools">
            <input ref={fileInput} type="file" multiple accept="image/*,audio/*,.pdf,.txt,.csv,.doc,.docx" hidden onChange={e => addFiles(e.target.files)} />
            <button type="button" aria-label="Add files or media" title="Add files or media" onClick={() => fileInput.current?.click()}><Plus size={20} /></button>
            <span className="flex-1" />
            <button type="button" aria-label={listening ? 'Stop voice input' : 'Start voice input'} title="Voice input" onClick={() => void toggleMic()}>{listening ? <MicOff size={19} /> : <Mic size={19} />}</button>
            <button type="submit" className="advisor-arrow" aria-label="Send message" disabled={loading || (!input.trim() && !files.length)}><ArrowUp size={20} /></button>
          </div>
        </form>
        <p className="advisor-footnote">Gani supports basic conversation and local tax explanations. Attachments are previewed locally and aren’t analysed. Voice recognition may use your browser’s online service.</p>
      </div>
    </div>
  </div>;
}

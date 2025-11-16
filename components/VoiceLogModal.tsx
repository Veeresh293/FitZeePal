
import React, { useState, useEffect, useRef } from 'react';
import { XIcon, MicrophoneIcon } from './icons';

interface VoiceLogModalProps {
  onTranscript: (transcript: string) => void;
  onClose: () => void;
  isPremium: boolean;
}

const VoiceLogModal: React.FC<VoiceLogModalProps> = ({ onTranscript, onClose, isPremium }) => {
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [finalTranscript, setFinalTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // FIX: Only set up speech recognition for premium users.
    if (!isPremium) return;

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError('Speech recognition is not supported in this browser.');
      return;
    }
    
    recognitionRef.current = new SpeechRecognition();
    const recognition = recognitionRef.current;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = (event: any) => setError(`Speech recognition error: ${event.error}`);

    recognition.onresult = (event: any) => {
      let interim = '';
      let final = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript;
        } else {
          interim += event.results[i][0].transcript;
        }
      }
      setInterimTranscript(interim);
      setFinalTranscript(prev => prev + final);
    };

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [isPremium]);

  const toggleListening = () => {
    if (!isPremium) return;

    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setFinalTranscript('');
      setInterimTranscript('');
      recognitionRef.current?.start();
    }
  };

  const handleLog = () => {
    if (finalTranscript.trim()) {
      onTranscript(finalTranscript.trim());
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md relative text-center">
        <button onClick={onClose} className="absolute top-3 right-3 p-1 text-gray-400 hover:text-gray-700">
          <XIcon className="w-6 h-6" />
        </button>
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Log with Your Voice</h2>
        {isPremium ? (
          <p className="text-gray-600 mb-6">Press the microphone and say what you ate. For example, "I had a bowl of oatmeal and a banana for breakfast."</p>
        ) : (
          <div className="text-center p-3 bg-yellow-50 border border-yellow-200 rounded-lg mb-4">
            <p className="text-sm text-yellow-800">✨ Voice logging is a <span className="font-bold">Premium</span> feature. Please upgrade your plan from your profile.</p>
          </div>
        )}

        {error ? (
          <p className="text-red-500 bg-red-50 p-3 rounded-lg">{error}</p>
        ) : (
          isPremium && <>
            <div className="min-h-[80px] bg-gray-100 rounded-lg p-4 text-left mb-6">
              <p>{finalTranscript}<span className="text-gray-500">{interimTranscript}</span></p>
            </div>
            <button
              onClick={toggleListening}
              className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto transition-colors shadow-lg ${isListening ? 'bg-red-500 text-white' : 'bg-green-500 text-white'}`}
              aria-label={isListening ? 'Stop listening' : 'Start listening'}
            >
              <MicrophoneIcon className="w-10 h-10" />
            </button>
            <p className={`mt-2 text-sm ${isListening ? 'text-gray-600 animate-pulse' : 'text-gray-500'}`}>
              {isListening ? 'Listening...' : 'Tap to start'}
            </p>
          </>
        )}

        <div className="mt-8 flex justify-end space-x-3">
          <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-full hover:bg-gray-300 transition-colors">Cancel</button>
          <button type="button" onClick={handleLog} disabled={!finalTranscript.trim() || !isPremium} className="px-6 py-2 bg-green-500 text-white font-semibold rounded-full hover:bg-green-600 disabled:bg-gray-400 transition-colors">Log Food</button>
        </div>
      </div>
    </div>
  );
};

export default VoiceLogModal;

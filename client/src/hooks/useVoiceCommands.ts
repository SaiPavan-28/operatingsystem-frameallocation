import { useState, useEffect, useCallback } from 'react';

interface VoiceCommandsProps {
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onNext: () => void;
  onSetAlgorithm: (algo: string) => void;
}

export const useVoiceCommands = ({
  onStart,
  onPause,
  onReset,
  onNext,
  onSetAlgorithm
}: VoiceCommandsProps) => {
  const [isListening, setIsListening] = useState(false);
  const [lastCommand, setLastCommand] = useState('');

  const handleResult = useCallback((event: any) => {
    const command = event.results[event.results.length - 1][0].transcript.toLowerCase();
    setLastCommand(command);

    if (command.includes('start') || command.includes('resume')) {
      onStart();
    } else if (command.includes('pause') || command.includes('stop')) {
      onPause();
    } else if (command.includes('reset') || command.includes('clear')) {
      onReset();
    } else if (command.includes('next') || command.includes('step')) {
      onNext();
    } else if (command.includes('algorithm equal')) {
      onSetAlgorithm('Equal');
    } else if (command.includes('algorithm proportional')) {
      onSetAlgorithm('Proportional');
    } else if (command.includes('algorithm priority')) {
      onSetAlgorithm('Priority');
    } else if (command.includes('algorithm dynamic')) {
      onSetAlgorithm('Dynamic');
    }
  }, [onStart, onPause, onReset, onNext, onSetAlgorithm]);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onresult = handleResult;
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);

    if (isListening) {
      try {
        recognition.start();
      } catch (e) {
        console.error("Speech recognition error:", e);
      }
    }

    return () => {
      recognition.stop();
    };
  }, [isListening, handleResult]);

  return { isListening, setIsListening, lastCommand };
};

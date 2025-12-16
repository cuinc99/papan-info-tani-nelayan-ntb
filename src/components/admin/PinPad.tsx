import { useState, useEffect } from 'react';

interface PinPadProps {
  onSubmit: (pin: string) => void | Promise<void>;
  error?: boolean;
  disabled?: boolean;
}

export function PinPad({ onSubmit, error, disabled }: PinPadProps) {
  const [pin, setPin] = useState('');

  // Reset pin when error occurs
  useEffect(() => {
    if (error) {
      setPin('');
    }
  }, [error]);

  const handleNumber = async (num: string) => {
    if (disabled || pin.length >= 4) return;
    
    const newPin = pin + num;
    setPin(newPin);
    if (newPin.length === 4) {
      await onSubmit(newPin);
    }
  };

  const handleDelete = () => {
    if (!disabled) {
      setPin(pin.slice(0, -1));
    }
  };

  const handleClear = () => {
    if (!disabled) {
      setPin('');
    }
  };

  return (
    <div className="pin-pad">
      <div className="pin-icon">🔐</div>
      <h2 className="pin-title">Masukkan PIN Admin</h2>
      
      {error && (
        <p className="pin-error">PIN salah! Silakan coba lagi.</p>
      )}
      
      <div className="pin-display">
        {[0, 1, 2, 3].map(i => (
          <div 
            key={i} 
            className={`pin-dot ${i < pin.length ? 'pin-dot--filled' : ''}`}
          />
        ))}
      </div>

      <div className="pin-grid">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
          <button
            key={num}
            className="pin-btn"
            onClick={() => handleNumber(num)}
            disabled={disabled}
          >
            {num}
          </button>
        ))}
        <button
          className="pin-btn pin-btn--action"
          onClick={handleClear}
          disabled={disabled}
        >
          C
        </button>
        <button
          className="pin-btn"
          onClick={() => handleNumber('0')}
          disabled={disabled}
        >
          0
        </button>
        <button
          className="pin-btn pin-btn--action"
          onClick={handleDelete}
          disabled={disabled}
        >
          ⌫
        </button>
      </div>

      <p className="pin-hint">PIN default: 1234</p>
    </div>
  );
}

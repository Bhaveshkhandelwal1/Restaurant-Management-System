import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

const QRScanner = ({ onScan, onClose }) => {
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState('');
  const [permissionStatus, setPermissionStatus] = useState('checking');
  const scannerRef = useRef(null);
  const html5QrCodeRef = useRef(null);

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (html5QrCodeRef.current) {
        html5QrCodeRef.current.stop().catch(() => {
          // Ignore errors during cleanup
        });
        html5QrCodeRef.current.clear().catch(() => {
          // Ignore errors during cleanup
        });
      }
    };
  }, []);

  const startScanning = async () => {
    try {
      setError('');
      setPermissionStatus('requesting');

      // Check if scanner is already initialized
      if (html5QrCodeRef.current) {
        await html5QrCodeRef.current.stop();
        await html5QrCodeRef.current.clear();
        html5QrCodeRef.current = null;
      }

      // Create new scanner instance
      const html5QrCode = new Html5Qrcode('qr-reader');
      html5QrCodeRef.current = html5QrCode;

      // Start scanning with configuration
      await html5QrCode.start(
        { facingMode: 'environment' }, // Use back camera on mobile
        {
          fps: 10, // Frames per second
          qrbox: { width: 250, height: 250 }, // Scanning box size
          aspectRatio: 1.0,
        },
        (decodedText) => {
          // Successfully scanned QR code
          handleScanSuccess(decodedText);
        },
        (errorMessage) => {
          // Scanning errors are expected, just ignore
          // This fires constantly while scanning
        }
      );

      setScanning(true);
      setPermissionStatus('granted');
    } catch (err) {
      console.error('Error starting scanner:', err);
      setScanning(false);
      setPermissionStatus('denied');
      
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError('Camera permission denied. Please allow camera access and try again.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setError('No camera found. Please use a device with a camera.');
      } else {
        setError('Failed to start camera. Please try again or enter code manually.');
      }
    }
  };

  const handleScanSuccess = async (decodedText) => {
    try {
      // Stop scanning immediately after successful scan
      if (html5QrCodeRef.current) {
        await html5QrCodeRef.current.stop();
        await html5QrCodeRef.current.clear();
        html5QrCodeRef.current = null;
      }

      setScanning(false);

      // Extract table code from QR data
      // QR code might contain various formats:
      // 1. Full URL: http://localhost:5173?code=TBL001
      // 2. Just code: TBL001
      // 3. URL without protocol: localhost:5173?code=TBL001
      let tableCode = decodedText.trim();
      
      // Try to extract code from URL
      try {
        // If it doesn't start with http, try adding it
        let urlString = decodedText.trim();
        if (!urlString.match(/^https?:\/\//i)) {
          urlString = `http://${urlString}`;
        }
        const url = new URL(urlString);
        const codeParam = url.searchParams.get('code');
        if (codeParam) {
          tableCode = codeParam;
        }
      } catch {
        // Not a valid URL, use the text directly as code
        tableCode = decodedText.trim();
      }

      // Validate that we have a code
      if (!tableCode || tableCode.length === 0) {
        setError('Invalid QR code. No table code found.');
        return;
      }

      // Callback with the extracted code (normalized to uppercase)
      if (onScan) {
        onScan(tableCode.toUpperCase().trim());
      }
    } catch (err) {
      console.error('Error processing scanned code:', err);
      setError('Error processing QR code. Please try again.');
    }
  };

  const stopScanning = async () => {
    try {
      if (html5QrCodeRef.current) {
        await html5QrCodeRef.current.stop();
        await html5QrCodeRef.current.clear();
        html5QrCodeRef.current = null;
      }
      setScanning(false);
    } catch (err) {
      console.error('Error stopping scanner:', err);
    }
  };

  const handleClose = () => {
    stopScanning();
    if (onClose) {
      onClose();
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.95)',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '500px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <h2 style={{ color: 'white', marginBottom: '1rem', textAlign: 'center' }}>
          Scan QR Code
        </h2>

        {error && (
          <div
            style={{
              padding: '1rem',
              marginBottom: '1rem',
              backgroundColor: '#fee',
              color: '#c33',
              borderRadius: '8px',
              width: '100%',
              textAlign: 'center',
            }}
          >
            {error}
          </div>
        )}

        <div
          id="qr-reader"
          style={{
            width: '100%',
            maxWidth: '400px',
            backgroundColor: '#000',
            borderRadius: '12px',
            overflow: 'hidden',
            marginBottom: '1rem',
          }}
        ></div>

        {!scanning && permissionStatus !== 'granted' && (
          <button
            onClick={startScanning}
            style={{
              padding: '1rem 2rem',
              fontSize: '1rem',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
              marginBottom: '1rem',
            }}
          >
            {permissionStatus === 'checking' || permissionStatus === 'requesting'
              ? 'Starting Camera...'
              : 'Start Camera'}
          </button>
        )}

        {scanning && (
          <p style={{ color: '#ccc', textAlign: 'center', marginBottom: '1rem' }}>
            Point your camera at the QR code on your table
          </p>
        )}

        <button
          onClick={handleClose}
          style={{
            padding: '0.75rem 1.5rem',
            fontSize: '1rem',
            backgroundColor: '#6c757d',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
          }}
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default QRScanner;


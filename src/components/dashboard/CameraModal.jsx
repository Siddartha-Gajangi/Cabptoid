import React from 'react';
import './CameraModal.css';

const CameraModal = ({ 
  showCamera, 
  closeCamera, 
  cameraType, 
  videoRef, 
  canvasRef, 
  captureImage 
}) => {
  if (!showCamera) return null;

  return (
    <div className="modal-overlay" style={{ zIndex: 1000 }}>
      <div className="modal-content glass" style={{ maxWidth: '600px', textAlign: 'center' }}>
        <div className="modal-header">
          <h2>Capture Photo for Punch {cameraType === 'in' ? 'In' : 'Out'}</h2>
          <button className="close-btn" onClick={closeCamera}>&times;</button>
        </div>
        <div style={{ margin: '1rem 0' }}>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            style={{
              width: '100%',
              maxWidth: '500px',
              borderRadius: '12px',
              transform: 'scaleX(-1)' // Mirroring effect for selfie
            }}
          ></video>
          <canvas ref={canvasRef} style={{ display: 'none' }}></canvas>
        </div>
        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={closeCamera}>Cancel</button>
          <button type="button" className="btn-primary" onClick={captureImage}>Capture & Punch {cameraType === 'in' ? 'In' : 'Out'}</button>
        </div>
      </div>
    </div>
  );
};

export default CameraModal;

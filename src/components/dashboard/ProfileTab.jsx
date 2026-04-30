import React, { useState, useRef, useEffect, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import './ProfileTab.css';

// Helper for cropping
const createImage = (url) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', (error) => reject(error));
    image.setAttribute('crossOrigin', 'anonymous');
    image.src = url;
  });

async function getCroppedImg(imageSrc, pixelCrop) {
  const image = await createImage(imageSrc);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  );

  return canvas.toDataURL('image/jpeg');
}

const ProfileTab = ({ currentUser, loginUsername }) => {
  const fileInputRef = useRef(null);

  // Fallback to localStorage if props are not provided (legacy support)
  const firstName = currentUser?.firstName || localStorage.getItem('firstName');
  const lastName = currentUser?.lastName || localStorage.getItem('lastName');
  const email = currentUser?.email || localStorage.getItem('email');
  const username = currentUser?.username || loginUsername || localStorage.getItem('username');
  const employeeId = currentUser?.employeeId || currentUser?.id || localStorage.getItem('employeeId');
  const userId = currentUser?.id || localStorage.getItem('userId');

  // Local storage key for profile picture, scoped by userId
  const photoKey = `profile_photo_${userId}`;
  const [profilePhoto, setProfilePhoto] = useState(localStorage.getItem(photoKey) || null);

  const fullName = [firstName, lastName].filter(Boolean).join(' ');

  const getInitials = (name) => {
    if (!name) return '??';
    const parts = name.split(' ');
    if (parts.length > 1) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  const handleAvatarClick = () => {
    setShowOptionsModal(true);
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB Limit
        alert("Image size should be less than 2MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result;
        setTempImage(base64String);
        setShowCropModal(true);
        setShowOptionsModal(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    if (window.confirm("Are you sure you want to remove your profile photo?")) {
      setProfilePhoto(null);
      localStorage.removeItem(photoKey);
      setShowOptionsModal(false);
    }
  };

  // --- CAMERA LOGIC ---
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef(null);
  const cameraCanvasRef = useRef(null);

  const startCamera = async () => {
    setShowOptionsModal(false);
    setShowCamera(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      alert('Unable to access camera');
      setShowCamera(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
    }
    setShowCamera(false);
  };

  const captureImage = () => {
    if (videoRef.current && cameraCanvasRef.current) {
      const canvas = cameraCanvasRef.current;
      const video = videoRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');

      // Mirror capture
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, 0, 0);

      const imageData = canvas.toDataURL('image/png');
      setTempImage(imageData);
      setShowCropModal(true);
      stopCamera();
    }
  };

  // --- CROP LOGIC ---
  const [showCropModal, setShowCropModal] = useState(false);
  const [tempImage, setTempImage] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const onCropComplete = useCallback((_croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleCropSave = async () => {
    try {
      const croppedImage = await getCroppedImg(tempImage, croppedAreaPixels);
      
      // Save to backend database
      const response = await fetch('/users/profile-picture', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ image: croppedImage })
      });

      if (!response.ok) {
        throw new Error('Failed to save to database');
      }

      setProfilePhoto(croppedImage);
      localStorage.setItem(photoKey, croppedImage);
      setShowCropModal(false);
      setTempImage(null);
    } catch (e) {
      console.error(e);
      alert("Failed to save profile image: " + e.message);
    }
  };

  // --- MODAL STATES ---
  const [showOptionsModal, setShowOptionsModal] = useState(false);
  const [showFullPhoto, setShowFullPhoto] = useState(false);

  return (
    <>
      <h1 className="dashboard-title">My Profile</h1>

      <div className="profile-details-card">
        <div className="profile-header-large">
          <div 
            className="profile-avatar-large uploadable" 
            onClick={handleAvatarClick}
            title="Profile Photo Options"
          >
            {profilePhoto ? (
              <img src={profilePhoto} alt="Profile" className="avatar-img" />
            ) : (
              getInitials(fullName || username)
            )}
            <div className="upload-overlay">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
            </div>
          </div>
          
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            style={{ display: 'none' }} 
          />

          <div className="profile-title-group">
            <h2>{fullName || username || 'Employee'}</h2>
            <p>{currentUser?.role || 'Staff Member'}</p>
          </div>
        </div>

        {/* --- OPTIONS MODAL --- */}
        {showOptionsModal && (
          <div className="profile-modal-overlay" onClick={() => setShowOptionsModal(false)}>
            <div className="profile-modal-content glass" onClick={e => e.stopPropagation()}>
              <h3>Profile Photo</h3>
              <div className="modal-options">
                {profilePhoto && <button onClick={() => { setShowOptionsModal(false); setShowFullPhoto(true); }}>See Full Photo</button>}
                <button onClick={() => fileInputRef.current.click()}>Upload from Gallery</button>
                <button onClick={startCamera}>Take Photo (Camera)</button>
                {profilePhoto && <button onClick={() => { setTempImage(profilePhoto); setShowCropModal(true); setShowOptionsModal(false); }}>Crop Current Photo</button>}
                {profilePhoto && <button className="cancel" onClick={handleRemovePhoto}>Remove Photo</button>}
                <button className="cancel" onClick={() => setShowOptionsModal(false)}>Cancel</button>
              </div>
            </div>
          </div>
        )}

        {/* --- FULL PHOTO MODAL --- */}
        {showFullPhoto && (
          <div className="profile-modal-overlay full-view" onClick={() => setShowFullPhoto(false)}>
            <div className="full-photo-container" onClick={e => e.stopPropagation()}>
              <button className="close-full" onClick={() => setShowFullPhoto(false)}>&times;</button>
              {profilePhoto ? (
                <img src={profilePhoto} alt="Full Profile" />
              ) : (
                <div className="initials-large">{getInitials(fullName || username)}</div>
              )}
            </div>
          </div>
        )}

        {/* --- CAMERA MODAL --- */}
        {showCamera && (
          <div className="profile-modal-overlay">
            <div className="camera-modal-content glass" onClick={e => e.stopPropagation()}>
              <h3>Take Profile Photo</h3>
              <div className="camera-view">
                <video ref={videoRef} autoPlay playsInline muted></video>
                <canvas ref={cameraCanvasRef} style={{ display: 'none' }}></canvas>
              </div>
              <div className="camera-actions">
                <button onClick={stopCamera}>Cancel</button>
                <button className="btn-primary" onClick={captureImage}>Capture</button>
              </div>
            </div>
          </div>
        )}

        {/* --- CROP MODAL --- */}
        {showCropModal && (
          <div className="profile-modal-overlay">
            <div className="crop-modal-content glass" onClick={e => e.stopPropagation()}>
              <h3>Crop Photo</h3>
              <div className="crop-container">
                <Cropper
                  image={tempImage}
                  crop={crop}
                  zoom={zoom}
                  aspect={1}
                  cropShape="round"
                  showGrid={false}
                  onCropChange={setCrop}
                  onCropComplete={onCropComplete}
                  onZoomChange={setZoom}
                />
              </div>
              <div className="crop-controls">
                <input
                  type="range"
                  value={zoom}
                  min={1}
                  max={3}
                  step={0.1}
                  aria-labelledby="Zoom"
                  onChange={(e) => setZoom(e.target.value)}
                />
              </div>
              <div className="camera-actions">
                <button onClick={() => { setShowCropModal(false); setTempImage(null); }}>Cancel</button>
                <button className="btn-primary" onClick={handleCropSave}>Save Changes</button>
              </div>
            </div>
          </div>
        )}

        <div className="profile-info-grid">

          <div className="info-item">
            <label>Employee ID</label>
            <p>{employeeId || 'N/A'}</p>
          </div>

          <div className="info-item">
            <label>Full Name</label>
            <p>{fullName || 'N/A'}</p>
          </div>

          <div className="info-item">
            <label>Username</label>
            <p>{username || 'N/A'}</p>
          </div>

          <div className="info-item">
            <label>Email Address</label>
            <p>{email || 'N/A'}</p>
          </div>

          <div className="info-item">
            <label>Department</label>
            <p>{currentUser?.department || 'Staff Member'}</p>
          </div>

        </div>
      </div>
    </>
  );
};


export default ProfileTab;
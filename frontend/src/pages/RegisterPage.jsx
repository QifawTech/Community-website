import React from 'react';
import { useNavigate } from 'react-router-dom';
import JoinModal from '../components/JoinModal';

const RegisterPage = () => {
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      {/* Close button click panninaa home page-ku pogum */}
      <JoinModal
        show={true}
        onClose={() => navigate('/')}
        onSwitchToLogin={() => navigate('/')}
      />
    </div>
  );
};

export default RegisterPage;
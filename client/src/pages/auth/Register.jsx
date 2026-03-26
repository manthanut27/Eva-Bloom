import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { data } = await api.post('/auth/register', { 
        email: formData.email, 
        password: formData.password,
        fullName: formData.name 
      });
      
      // Save the custom JWT token to localStorage
      localStorage.setItem('token', data.data.token);
      
      toast.success('Account created successfully');
      setIsSubmitted(true);
      
      setTimeout(() => {
        navigate('/account/profile');
      }, 3000); // give them a moment to read the success screen
      
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Failed to create account');
      setIsLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center py-20 px-4 sm:px-6 lg:px-8 bg-eva-surface relative">
        <div className="w-full max-w-md relative z-10 bg-eva-surface-container-lowest p-10 text-center shadow-[0_10px_40px_rgba(27,28,25,0.04)] outline outline-1 outline-eva-outline-variant/15">
          <div className="w-16 h-16 mx-auto bg-eva-primary-fixed/30 rounded-full flex items-center justify-center mb-6">
            <svg className="w-8 h-8 text-eva-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-3xl font-serif text-eva-on-surface mb-4">Request Received</h2>
          <p className="text-eva-on-surface-variant font-sans mb-8">
            Thank you, {formData.name}. We've sent a verification link to <span className="text-eva-on-surface font-medium">{formData.email}</span>. Please verify your email to access the atelier.
          </p>
          <Link to="/login" className="inline-block border-b border-eva-primary text-eva-primary hover:text-eva-primary-container pb-1 transition-colors uppercase tracking-widest text-sm font-medium">
            Return to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-20 px-4 sm:px-6 lg:px-8 bg-eva-surface relative overflow-hidden">
      
      {/* Decorative Blur */}
      <div className="absolute top-[80%] right-[-10%] w-[40%] h-[40%] bg-eva-primary-fixed opacity-15 blur-[100px] pointer-events-none rounded-full" />

      <div className="w-full max-w-md relative z-10 bg-eva-surface-container-lowest p-10 shadow-[0_10px_40px_rgba(27,28,25,0.04)] outline outline-1 outline-eva-outline-variant/15">
        
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-serif text-eva-on-surface tracking-wide mb-2">Join the Atelier</h2>
          <p className="text-eva-on-surface-variant font-sans text-sm">Create an account to curate your private collection.</p>
        </div>

        <form className="space-y-8" onSubmit={handleRegister}>
          <div className="space-y-6">
            
            <div className="relative">
              <input
                id="name"
                name="name"
                type="text"
                required
                className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors font-sans"
                placeholder="Full Name"
                value={formData.name}
                onChange={handleChange}
              />
              <label 
                htmlFor="name" 
                className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:-top-4 peer-required:peer-valid:text-xs tracking-wide"
              >
                Full Name
              </label>
            </div>

            <div className="relative">
              <input
                id="email-address"
                name="email"
                type="email"
                required
                className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors font-sans"
                placeholder="Email address"
                value={formData.email}
                onChange={handleChange}
              />
              <label 
                htmlFor="email-address" 
                className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:-top-4 peer-required:peer-valid:text-xs tracking-wide"
              >
                Email Address
              </label>
            </div>
            
            <div className="relative">
              <input
                id="password"
                name="password"
                type="password"
                required
                className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors font-sans"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
              />
              <label 
                htmlFor="password" 
                className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:-top-4 peer-required:peer-valid:text-xs tracking-wide"
              >
                Password
              </label>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-none shadow-sm text-sm font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-eva-primary tracking-widest uppercase disabled:opacity-50"
            >
              {isLoading ? 'Requesting...' : 'Request Access'}
            </button>
          </div>
        </form>

        <div className="mt-8 text-center text-sm font-sans text-eva-on-surface-variant">
          Already a member?{' '}
          <Link to="/login" className="text-eva-primary hover:underline underline-offset-4 transition-all">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;

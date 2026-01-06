import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, NavLink } from 'react-router';
import { loginUser } from "../authSlice";
import { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { generateMnemonic } from '../services/wallet';

const loginSchema = z.object({
  emailId: z.string().email("Invalid Email"),
  password: z.string().min(8, "Password is too weak")
});

function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading } = useSelector(state => state.auth);

  const [showPassword, setShowPassword] = useState(false);
  const [mnemonic, setMnemonic] = useState('');
  const [newMnemonic, setNewMnemonic] = useState('');
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({ resolver: zodResolver(loginSchema) });

  /* ===================== AUTH EFFECT ===================== */

  useEffect(() => {
    if (isAuthenticated) {
      const savedMnemonic = localStorage.getItem('mnemonic');
      if (savedMnemonic) {
        navigate('/wallet-setup');
      }
    }
  }, [isAuthenticated, navigate]);

  /* ===================== LOGIN ===================== */

  const onSubmit = (data) => {
    dispatch(loginUser(data));
  };

  /* ===================== MNEMONIC LOGIC ===================== */

  const handleCreateMnemonic = () => {
    const generated = generateMnemonic();
    setNewMnemonic(generated);
  };

  const handleProceedWithMnemonic = () => {
    localStorage.setItem('mnemonic', newMnemonic);
    navigate('/');
  };

  const handleImportMnemonic = (e) => {
    e.preventDefault();
    if (!mnemonic.trim() || mnemonic.trim().split(' ').length !== 12) {
      setError('Please enter a valid 12-word mnemonic phrase.');
      return;
    }
    localStorage.setItem('mnemonic', mnemonic.trim());
    navigate('/');
  };

  /* ===================== MNEMONIC UI ===================== */

  if (isAuthenticated && !localStorage.getItem('mnemonic')) {

    // Show generated mnemonic
    if (newMnemonic) {
      return (
        <div className="max-w-md mx-auto mt-10 bg-white p-8 rounded-xl shadow-lg">
          <h2 className="text-2xl font-bold text-center mb-4">
            Save Your Secret Phrase
          </h2>

          <div className="bg-yellow-100 border-l-4 border-yellow-500 p-4 mb-4">
            <p className="font-bold">IMPORTANT!</p>
            <p>Write this phrase down. It cannot be recovered.</p>
          </div>

          <div className="bg-gray-900 text-white p-4 rounded-lg text-center font-mono">
            {newMnemonic}
          </div>

          <button
            onClick={handleProceedWithMnemonic}
            className="mt-4 w-full bg-blue-600 text-white py-2 rounded-lg"
          >
            I've Saved It, Continue
          </button>
        </div>
      );
    }

    // Import / Create wallet
    return (
      <div className="max-w-lg mx-auto mt-10 space-y-6">

        {/* Import Wallet */}
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h2 className="text-xl font-semibold mb-3">Import Wallet</h2>
          <form onSubmit={handleImportMnemonic}>
            <textarea
              value={mnemonic}
              onChange={(e) => setMnemonic(e.target.value)}
              placeholder="Enter your 12-word mnemonic..."
              className="w-full border rounded-lg p-3"
              rows="3"
            />
            {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
            <button className="mt-4 w-full bg-blue-600 text-white py-2 rounded-lg">
              Import Wallet
            </button>
          </form>
        </div>

        {/* Create Wallet */}
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h2 className="text-xl font-semibold mb-2">Create New Wallet</h2>
          <button
            onClick={handleCreateMnemonic}
            className="w-full bg-gray-800 text-white py-2 rounded-lg"
          >
            Create Wallet
          </button>
        </div>

      </div>
    );
  }

  /* ===================== LOGIN FORM ===================== */

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-sm bg-white shadow-lg rounded-xl p-8">

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

          {/* Email */}
          <div>
            <label className="text-sm font-medium">Email</label>
            <input
              type="email"
              {...register('emailId')}
              className="w-full border rounded-md px-3 py-2"
            />
            {errors.emailId && <p className="text-red-500 text-xs">{errors.emailId.message}</p>}
          </div>

          {/* Password */}
          <div>
            <label className="text-sm font-medium">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                {...register('password')}
                className="w-full border rounded-md px-3 py-2"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && <p className="text-red-500 text-xs">{errors.password.message}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-md"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

        </form>

        <p className="text-center text-sm mt-4">
          Don&apos;t have an account?{' '}
          <NavLink to="/signup" className="text-blue-600">Sign Up</NavLink>
        </p>
      </div>
    </div>
  );
}

export default Login;

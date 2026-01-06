import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff ,Github } from 'lucide-react'
import { useState, useEffect} from 'react'
import { registerUser } from '../authSlice'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, NavLink } from 'react-router'
import { FcGoogle } from 'react-icons/fc'
import { generateMnemonic } from '../services/wallet';

const signupSchema = z.object({
  firstName: z.string().min(3, 'Minimum character should be 3'),
  emailId: z.string().email('Invalid Email'),
  password: z.string().min(8, 'Password is too weak'),
})

function Signup() {
  const [showPassword, setShowPassword] = useState(false)

  // ✅ NEW STATES
  const [mnemonic, setMnemonic] = useState('')
  const [showMnemonic, setShowMnemonic] = useState(false)

  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { isAuthenticated, loading } = useSelector((state) => state.auth)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(signupSchema),
  })

  // ✅ AFTER REGISTER SUCCESS → CREATE MNEMONIC
  useEffect(() => {
    if (isAuthenticated && !mnemonic) {
      const phrase = generateMnemonic()
      setMnemonic(phrase)
      setShowMnemonic(true)
    }
  }, [isAuthenticated, mnemonic])

  const onSubmit = (data) => {
    dispatch(registerUser(data))
  }

  // ✅ USER CONFIRMS MNEMONIC
  const handleMnemonicConfirm = () => {
    localStorage.setItem('walletMnemonic', mnemonic)
    navigate('/dashboard')
  }

  // ================= MNEMONIC SCREEN =================
  if (showMnemonic) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
        <div className="max-w-md bg-white p-6 rounded-xl shadow-lg">
          <h2 className="text-xl font-bold text-center mb-4">
            Save Your Secret Phrase
          </h2>

          <div className="bg-yellow-100 border-l-4 border-yellow-500 p-3 text-sm mb-4">
            ⚠️ Write this down. This is the ONLY way to recover your wallet.
          </div>

          <div className="bg-gray-900 text-white p-4 rounded-lg text-center font-mono text-lg mb-4">
            {mnemonic}
          </div>

          <button
            onClick={handleMnemonicConfirm}
            className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold"
          >
            I’ve Saved It, Continue
          </button>
        </div>
      </div>
    )
  }

  // ================= SIGNUP FORM =================
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="w-full max-w-sm bg-white shadow-lg rounded-3xl px-6 py-8">

        <header className="fixed top-0 left-0 w-full flex justify-between items-center px-6 py-4 bg-white shadow">
          <h1 className="text-xl font-bold text-blue-600">AlgoVerse</h1>
        </header>

        <form onSubmit={handleSubmit(onSubmit)}>

          {/* First Name */}
          <div className="mb-4">
            <label className="font-semibold text-sm text-gray-600 block">
              First Name
            </label>
            <input
              type="text"
              className="border text-black rounded-lg px-3 py-2 mt-1 text-sm w-full"
              {...register('firstName')}
            />
            {errors.firstName && <p className="text-red-500 text-xs">{errors.firstName.message}</p>}
          </div>

          {/* Email */}
          <div className="mb-4">
            <label className="font-semibold text-sm text-gray-600 block">
              Email
            </label>
            <input
              type="email"
              className="border text-black rounded-lg px-3 py-2 mt-1 text-sm w-full"
              {...register('emailId')}
            />
            {errors.emailId && <p className="text-red-500 text-xs">{errors.emailId.message}</p>}
          </div>

          {/* Password */}
          <div className="mb-6">
            <label className="font-semibold text-sm text-gray-600 block">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                className="border text-black rounded-lg px-3 py-2 mt-1 text-sm w-full"
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && <p className="text-red-500 text-xs">{errors.password.message}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 bg-blue-600 text-white rounded-lg font-semibold"
          >
            {loading ? 'Signing Up...' : 'Sign Up'}
          </button>
        </form>

        <p className="text-center text-sm mt-6">
          Already have an account?{' '}
          <NavLink to="/login" className="text-blue-600 font-semibold">
            Login
          </NavLink>
        </p>
      </div>
    </div>
  )
}

export default Signup

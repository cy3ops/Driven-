import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/services';
import toast from 'react-hot-toast';
import { Eye, EyeOff, ShieldCheck, UserPlus } from 'lucide-react';
import { FACULTIES, getProgrammesForFaculty } from '../utils/academicData';

const passwordRules = [
  { id: 'length', label: '6+ characters', test: (value) => value.length >= 6 },
  { id: 'upper', label: 'Uppercase', test: (value) => /[A-Z]/.test(value) },
  { id: 'lower', label: 'Lowercase', test: (value) => /[a-z]/.test(value) },
  { id: 'number', label: 'Number', test: (value) => /\d/.test(value) },
  { id: 'symbol', label: 'Symbol', test: (value) => /[^A-Za-z0-9]/.test(value) },
];

const isStrongPassword = (value) => passwordRules.every((rule) => rule.test(value));

const RegisterPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    surname: '',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student',
    faculty: '',
    department: '',
    programme: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'faculty' ? { programme: '', department: '' } : {}),
      ...(name === 'programme' ? { department: value } : {}),
    }));
  };

  const availableProgrammes = getProgrammesForFaculty(formData.faculty);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (!isStrongPassword(formData.password)) {
      toast.error('Password must include uppercase, lowercase, number, and symbol');
      return;
    }

    if (!formData.faculty || !formData.programme) {
      toast.error('Faculty and programme are required');
      return;
    }

    setLoading(true);

    try {
      const { confirmPassword, ...registerData } = formData;
      const response = await authService.register(registerData);
      login(response.user, response.token);
      toast.success('Registration successful!');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,#0f172a_0%,#164e63_52%,#365314_100%)] flex items-center justify-center p-4 py-8">
      <div className="w-full max-w-5xl grid lg:grid-cols-[0.9fr_1.1fr] bg-white rounded-2xl shadow-2xl overflow-hidden dark:bg-slate-900">
        <div className="hidden lg:flex flex-col justify-between p-10 bg-slate-950 text-white">
          <div>
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500 text-slate-950 mb-8">
              <UserPlus size={26} />
            </div>
            <h1 className="text-4xl font-bold mb-4">Driven</h1>
            <p className="text-slate-300 leading-7">
              Create a secure school cloud account with room for classes, projects, and shared resources.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg border border-white/10 p-4">
              <p className="text-2xl font-bold text-cyan-300">5GB</p>
              <p className="text-slate-300">Student storage</p>
            </div>
            <div className="rounded-lg border border-white/10 p-4">
              <ShieldCheck className="mb-2 text-lime-300" size={22} />
              <p className="text-slate-300">Protected access</p>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <div className="mb-7">
            <p className="text-sm font-semibold uppercase tracking-wider text-cyan-700">Create account</p>
            <h2 className="text-3xl font-bold text-slate-950 mt-1 dark:text-slate-100">Join Driven</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Surname
                </label>
                <input
                  type="text"
                  name="surname"
                  value={formData.surname}
                  onChange={handleChange}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  First Name
                </label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Last Name <span className="text-gray-400">(optional)</span>
                </label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Role
              </label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="input-field"
              >
                <option value="student">Student</option>
                <option value="lecturer">Lecturer</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Faculty
              </label>
              <select
                name="faculty"
                value={formData.faculty}
                onChange={handleChange}
                className="input-field"
                required
              >
                <option value="">Choose faculty</option>
                {FACULTIES.map((faculty) => (
                  <option key={faculty.name} value={faculty.name}>
                    {faculty.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Department
              </label>
              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., Microbiology"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Programme
              </label>
              <select
                name="programme"
                value={formData.programme}
                onChange={handleChange}
                className="input-field"
                disabled={!formData.faculty}
                required
              >
                <option value="">{formData.faculty ? 'Choose programme' : 'Choose faculty first'}</option>
                {availableProgrammes.map((programme) => (
                  <option key={programme} value={programme}>
                    {programme}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="input-field pr-12"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-cyan-700"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-5 gap-2">
                {passwordRules.map((rule) => {
                  const passed = rule.test(formData.password);
                  return (
                    <span
                      key={rule.id}
                      className={`rounded-md border px-2 py-1 text-xs font-medium ${
                        passed
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-gray-200 bg-gray-50 text-gray-500'
                      }`}
                    >
                      {rule.label}
                    </span>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="input-field pr-12"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((value) => !value)}
                  className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-cyan-700"
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              <UserPlus size={18} />
              {loading ? 'Creating Account...' : 'Sign Up'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="text-cyan-700 hover:text-cyan-800 font-medium">
                Log in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;

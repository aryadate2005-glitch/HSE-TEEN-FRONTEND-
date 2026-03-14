import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import useForm from '../../hooks/useForm';
import { registerSchema } from '../../utils/validators';
import InputField from '../../components/common/InputField';
import Dropdown from '../../components/common/Dropdown';
import Button from '../../components/common/Button';
import ErrorMessage from '../../components/common/ErrorMessage';
import { ShieldCheck } from 'lucide-react';

const ROLE_OPTIONS = [
  { value: 'worker', label: 'Worker' },
  { value: 'supervisor', label: 'Supervisor' },
  { value: 'safety_officer', label: 'Safety Officer' },
  { value: 'management', label: 'Management' },
];

const Register = () => {
  const { register: registerUser, loading } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm(registerSchema);

  const onSubmit = async (data) => {
    setError('');
    const { confirmPassword, ...submitData } = data;
    const result = await registerUser(submitData);
    if (result.success) {
      setSuccess('Registration successful! Please verify your email.');
      setTimeout(() => navigate('/login'), 2000);
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-md p-8">

        {/* Logo */}
        <div className="flex flex-col items-center mb-6">
          <div className="bg-blue-600 p-3 rounded-xl mb-3">
            <ShieldCheck size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">HSE System</h1>
        </div>

        <h2 className="text-xl font-semibold text-gray-700 mb-6">Create Account</h2>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <ErrorMessage message={error} />

          {success && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-green-600 text-sm">
              {success}
            </div>
          )}

          <InputField label="Full Name" name="name" placeholder="John Doe" register={register} error={errors.name?.message} required />
          <InputField label="Email" name="email" type="email" placeholder="you@example.com" register={register} error={errors.email?.message} required />
          <Dropdown label="Role" name="role" options={ROLE_OPTIONS} register={register} error={errors.role?.message} required />
          <InputField label="Employee ID" name="employeeId" placeholder="EMP001" register={register} error={errors.employeeId?.message} />
          <InputField label="Department" name="department" placeholder="Construction" register={register} error={errors.department?.message} />
          <InputField label="Phone" name="phone" placeholder="9876543210" register={register} error={errors.phone?.message} />
          <InputField label="Password" name="password" type="password" placeholder="••••••••" register={register} error={errors.password?.message} required />
          <InputField label="Confirm Password" name="confirmPassword" type="password" placeholder="••••••••" register={register} error={errors.confirmPassword?.message} required />

          <Button type="submit" loading={loading} fullWidth>Register</Button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-600 font-medium hover:underline">Sign In</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
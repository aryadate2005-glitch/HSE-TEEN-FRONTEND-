import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { incidentSchema } from '../../utils/validators';
import { INCIDENT_TYPES } from '../../utils/constants';
import InputField from '../../components/common/InputField';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import ErrorMessage from '../../components/common/ErrorMessage';
import Dropdown from '../../components/common/Dropdown';
import api from '../../services/api';
import incidentService from '../../services/incidentService';
import { CheckCircle, X, Upload } from 'lucide-react';

const SEVERITY_OPTIONS = [
  { value: 'low',      label: '🟢 Low',      color: 'border-green-400 bg-green-50 text-green-700' },
  { value: 'medium',   label: '🟡 Medium',   color: 'border-yellow-400 bg-yellow-50 text-yellow-700' },
  { value: 'high',     label: '🟠 High',     color: 'border-orange-400 bg-orange-50 text-orange-700' },
  { value: 'critical', label: '🔴 Critical', color: 'border-red-400 bg-red-50 text-red-700' },
];

const IncidentReportForm = () => {
  const navigate = useNavigate();
  const [loading, setLoading]           = useState(false);
  const [showSuccess, setShowSuccess]   = useState(false);
  const [selectedSeverity, setSeverity] = useState('');
  const [hasInjury, setHasInjury]       = useState(false);
  const [witnesses, setWitnesses]       = useState([{ name: '', contact: '' }]);
  const [photos, setPhotos]             = useState([]);
  const [descLength, setDescLength]     = useState(0);
  const [error, setError]               = useState('');

  const { register, handleSubmit, setValue, formState: { errors } } = useForm({
    resolver: yupResolver(incidentSchema),
  });

  // ─── Witnesses helpers ──────────────────────────────────────────────────────
  const addWitness = () => {
    if (witnesses.length < 3) setWitnesses([...witnesses, { name: '', contact: '' }]);
  };
  const removeWitness = (i) => setWitnesses(witnesses.filter((_, idx) => idx !== i));
  const updateWitness = (i, field, value) => {
    const updated = [...witnesses];
    updated[i][field] = value;
    setWitnesses(updated);
  };

  // ─── Photo helpers ──────────────────────────────────────────────────────────
  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files);
    if (photos.length + files.length > 5) {
      alert('Maximum 5 photos allowed');
      return;
    }
    const newPhotos = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setPhotos([...photos, ...newPhotos]);
  };
  const removePhoto = (i) => setPhotos(photos.filter((_, idx) => idx !== i));

  // ─── Submit ─────────────────────────────────────────────────────────────────
  const onSubmit = async (data, isDraft = false) => {
    setError('');
    setLoading(true);
    try {
      // Step 1: Submit incident as JSON
      const payload = {
        incidentType: data.incidentType,
        description:  data.description,
        severity:     data.severity,
        hasInjury,
        isDraft,
        dateTime: new Date().toISOString(),
        location: {
          building:      data.location?.building      || '',
          floor:         data.location?.floor         || '',
          zone:          data.location?.zone          || '',
          manualAddress: data.location?.manualAddress || '',
        },
        witnesses: witnesses.filter((w) => w.name.trim()),
      };

      const res = await api.post('/worker/incidents', payload);
      const incidentId = res.data.data?.incident?._id;

      // Step 2: Upload photos separately if any
      if (incidentId && photos.length > 0) {
        const formData = new FormData();
        photos.forEach((p) => formData.append('photos', p.file));
        try {
          await incidentService.uploadPhotos(incidentId, formData);
        } catch (photoErr) {
          console.error('Photo upload failed (non-fatal):', photoErr.message);
        }
      }

      if (!isDraft) {
        setShowSuccess(true);
      } else {
        navigate('/worker/reports');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 lg:p-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button type="button" onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-lg">
          <X size={18} className="text-gray-500" />
        </button>
        <h1 className="text-xl font-bold text-gray-800">Report Incident</h1>
      </div>

      <form onSubmit={handleSubmit((data) => onSubmit(data, false))} className="flex flex-col gap-5">

        <ErrorMessage message={error} />

        {/* Incident Type */}
        <Dropdown
          label="Incident Type"
          name="incidentType"
          options={INCIDENT_TYPES}
          register={register}
          error={errors.incidentType?.message}
          required
        />

        {/* Location */}
        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">Location</p>
          <div className="grid grid-cols-2 gap-3">
            <InputField label="Building"       name="location.building"      register={register} placeholder="Block A" />
            <InputField label="Floor"          name="location.floor"         register={register} placeholder="3rd Floor" />
            <InputField label="Zone"           name="location.zone"          register={register} placeholder="Zone 1" />
            <InputField label="Manual Address" name="location.manualAddress" register={register} placeholder="Near Gate 2" />
          </div>
        </div>

        {/* Description */}
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={4}
            placeholder="Describe the incident in detail (minimum 50 characters)..."
            {...register('description')}
            onChange={(e) => setDescLength(e.target.value.length)}
            className={`w-full px-3 py-2 border rounded-lg text-sm outline-none resize-none
              ${errors.description ? 'border-red-400' : 'border-gray-300 focus:border-blue-500'}`}
          />
          <div className="flex justify-between">
            {errors.description && <p className="text-xs text-red-500">{errors.description.message}</p>}
            <p className={`text-xs ml-auto ${descLength < 50 ? 'text-red-400' : 'text-green-500'}`}>
              {descLength}/50 min
            </p>
          </div>
        </div>

        {/* Severity */}
        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">Severity <span className="text-red-500">*</span></p>
          <div className="grid grid-cols-2 gap-2">
            {SEVERITY_OPTIONS.map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => { setSeverity(s.value); setValue('severity', s.value); }}
                className={`px-3 py-2.5 rounded-lg border-2 text-sm font-medium transition-all
                  ${selectedSeverity === s.value
                    ? s.color + ' border-current'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}
              >
                {s.label}
              </button>
            ))}
          </div>
          {errors.severity && <p className="text-xs text-red-500 mt-1">{errors.severity.message}</p>}
        </div>

        {/* Injury Toggle */}
        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <div>
            <p className="text-sm font-medium text-gray-700">Injury Involved?</p>
            <p className="text-xs text-gray-400">Did this incident result in any injury?</p>
          </div>
          <button
            type="button"
            onClick={() => setHasInjury(!hasInjury)}
            className={`relative w-12 h-6 rounded-full transition-colors ${hasInjury ? 'bg-red-500' : 'bg-gray-300'}`}
          >
            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform
              ${hasInjury ? 'translate-x-7' : 'translate-x-1'}`}
            />
          </button>
        </div>

        {/* Photos */}
        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">Photos (max 5)</p>
          <div className="grid grid-cols-3 gap-2 mb-2">
            {photos.map((photo, i) => (
              <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-gray-200">
                <img src={photo.preview} alt="" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removePhoto(i)}
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
            {photos.length < 5 && (
              <label className="aspect-square rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors">
                <Upload size={20} className="text-gray-400" />
                <span className="text-xs text-gray-400 mt-1">Upload</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png"
                  multiple
                  className="hidden"
                  onChange={handlePhotoUpload}
                />
              </label>
            )}
          </div>
          <p className="text-xs text-gray-400">{photos.length}/5 photos • JPG/PNG only • 5MB max</p>
        </div>

        {/* Witnesses */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-gray-700">Witnesses</p>
            {witnesses.length < 3 && (
              <button type="button" onClick={addWitness} className="text-xs text-blue-600 hover:underline">
                + Add Witness
              </button>
            )}
          </div>
          <div className="flex flex-col gap-2">
            {witnesses.map((w, i) => (
              <div key={i} className="flex gap-2 items-start">
                <div className="flex-1 grid grid-cols-2 gap-2">
                  <input
                    placeholder="Name"
                    value={w.name}
                    onChange={(e) => updateWitness(i, 'name', e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:border-blue-500"
                  />
                  <input
                    placeholder="Contact"
                    value={w.contact}
                    onChange={(e) => updateWitness(i, 'contact', e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:border-blue-500"
                  />
                </div>
                {witnesses.length > 1 && (
                  <button type="button" onClick={() => removeWitness(i)}
                    className="p-2 text-red-400 hover:bg-red-50 rounded-lg mt-0.5">
                    <X size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-2">
          <Button variant="secondary" type="button" onClick={() => navigate(-1)} className="flex-1">
            Cancel
          </Button>
          <Button
            variant="outline"
            type="button"
            onClick={handleSubmit((data) => onSubmit(data, true))}
            className="flex-1"
          >
            Save Draft
          </Button>
          <Button type="submit" loading={loading} className="flex-1">
            Submit
          </Button>
        </div>
      </form>

      {/* Success Modal */}
      <Modal
        isOpen={showSuccess}
        onClose={() => { setShowSuccess(false); navigate('/worker/dashboard'); }}
        title="Incident Reported!"
        size="sm"
      >
        <div className="flex flex-col items-center text-center gap-4 py-4">
          <CheckCircle size={56} className="text-green-500" />
          <p className="text-gray-600">
            Incident submitted successfully. Supervisor will review it shortly.
          </p>
          <Button onClick={() => { setShowSuccess(false); navigate('/worker/dashboard'); }} fullWidth>
            Go to Dashboard
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default IncidentReportForm;
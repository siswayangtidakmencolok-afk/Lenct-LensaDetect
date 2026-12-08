import React, { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { useAnalysis } from '../../context/AnalysisContext';
import { ImageDropzone } from '../upload/ImageDropzone';
import { ModelNotice } from '../shared/ModelNotice';
import { ProvenanceBadge } from '../shared/ProvenanceBadge';
import { ArrowRight, AlertTriangle } from 'lucide-react';

interface FormState {
  crop_type: string;
  quantity: string;
  harvest_age: string;
  storage_location: string;
  temperature: string;
  humidity: string;
  notes: string;
}

interface FormErrors {
  crop_type?: string;
  quantity?: string;
  harvest_age?: string;
  images?: string;
}

interface BatchContextFormProps {
  /** When true, images are managed elsewhere on the page and only a count is shown here. */
  hideDropzone?: boolean;
}

export const BatchContextForm: React.FC<BatchContextFormProps> = ({ hideDropzone = false }) => {
  const navigate = useNavigate();
  const { uploadedImages, inferenceAvailable, runAnalysis, isAnalyzing, analysisError } = useAnalysis();

  const [formData, setFormData] = useState<FormState>({
    crop_type: 'Chili',
    quantity: '25.0',
    harvest_age: '3-4',
    storage_location: 'market',
    temperature: '28.0',
    humidity: 'high',
    notes: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.crop_type.trim()) {
      newErrors.crop_type = 'Crop type is required.';
    }

    if (!formData.quantity.trim() || isNaN(Number(formData.quantity)) || Number(formData.quantity) <= 0) {
      newErrors.quantity = 'A valid positive quantity number is required.';
    }

    if (!formData.harvest_age.trim()) {
      newErrors.harvest_age = 'Harvest age selection is required.';
    }

    if (uploadedImages.length === 0) {
      newErrors.images = 'At least one image file is required.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!inferenceAvailable) {
      // Blocker enforcement: Inference is disabled when checkpoint is absent
      return;
    }

    if (!validate()) {
      return;
    }

    const payload = new FormData();
    payload.append('crop_type', formData.crop_type.trim());
    payload.append('quantity', formData.quantity.trim());
    payload.append('harvest_age', formData.harvest_age.trim());

    if (formData.storage_location.trim()) {
      payload.append('storage_location', formData.storage_location.trim());
    }

    if (formData.temperature.trim()) {
      payload.append('temperature', formData.temperature.trim());
    }

    if (formData.humidity.trim()) {
      payload.append('humidity', formData.humidity.trim());
    }

    if (formData.notes.trim()) {
      payload.append('notes', formData.notes.trim());
    }

    // Append images using the repeated "images" field name
    uploadedImages.forEach((item) => {
      payload.append('images', item.file, item.file.name);
    });

    const success = await runAnalysis(payload);
    if (success) {
      navigate('/results');
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Missing Checkpoint Blocker Banner */}
      {!inferenceAvailable && (
        <ModelNotice />
      )}

      {analysisError && (
        <div
          role="alert"
          style={{
            backgroundColor: '#FFF1EE',
            border: '1px solid #A63D24',
            borderRadius: '4px',
            padding: '12px 16px',
            color: '#151D19',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <AlertTriangle size={16} color="#A63D24" style={{ flexShrink: 0 }} />
          <div>
            <strong>Analysis Failed:</strong> {analysisError}
          </div>
        </div>
      )}

      {/* Region 1: Batch Identification */}
      <section
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--color-line)',
          borderRadius: '6px',
          padding: '24px',
          boxShadow: 'var(--shadow-subtle)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div>
            <h2 style={{ fontSize: '17px', fontWeight: 600, color: 'var(--color-ink)', margin: 0 }}>
              1. Batch Context & Parameters
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--color-muted)', margin: '2px 0 0 0' }}>
              Required operational parameters accepted by <code style={{ fontFamily: 'var(--font-mono)' }}>POST /api/analyze</code>
            </p>
          </div>
          <ProvenanceBadge kind="user" customText="User Context" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '18px' }}>
          {/* Crop Type */}
          <div>
            <label
              htmlFor="crop_type"
              style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: 'var(--color-ink)', marginBottom: '5px' }}
            >
              Crop Type <span style={{ color: '#A63D24' }}>*</span>
            </label>
            <input
              id="crop_type"
              type="text"
              value={formData.crop_type}
              readOnly
              aria-readonly="true"
              title="CircuLens MVP supports chili only"
              style={{
                width: '100%',
                padding: '8px 10px',
                fontSize: '13px',
                border: `1px solid ${errors.crop_type ? '#A63D24' : 'var(--color-line)'}`,
                borderRadius: '3px',
                backgroundColor: '#FFFFFF',
                color: 'var(--color-ink)',
              }}
            />
            {errors.crop_type && (
              <span style={{ fontSize: '11px', color: '#A63D24', marginTop: '3px', display: 'block' }}>
                {errors.crop_type}
              </span>
            )}
            <span style={{ fontSize: '11px', color: 'var(--color-muted)', marginTop: '4px', display: 'block' }}>
              Note: Crop type is recorded by the API and echoed in results, but does not condition the classifier head.
            </span>
          </div>

          {/* Quantity */}
          <div>
            <label
              htmlFor="quantity"
              style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: 'var(--color-ink)', marginBottom: '5px' }}
            >
              Batch Quantity <span style={{ color: '#A63D24' }}>*</span>
            </label>
            <input
              id="quantity"
              type="number"
              step="any"
              min="0.1"
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
              placeholder="e.g. 50"
              style={{
                width: '100%',
                padding: '8px 10px',
                fontSize: '13px',
                border: `1px solid ${errors.quantity ? '#A63D24' : 'var(--color-line)'}`,
                borderRadius: '3px',
                backgroundColor: '#FFFFFF',
                color: 'var(--color-ink)',
              }}
              className="tabular-numbers"
            />
            {errors.quantity && (
              <span style={{ fontSize: '11px', color: '#A63D24', marginTop: '3px', display: 'block' }}>
                {errors.quantity}
              </span>
            )}
            <span style={{ fontSize: '11px', color: 'var(--color-muted)', marginTop: '4px', display: 'block' }}>
              Ambiguity caveat: Quantity unit is unvalidated in request, but response reports estimated at-risk quantity in kg.
            </span>
          </div>

          {/* Harvest Age */}
          <div>
            <label
              htmlFor="harvest_age"
              style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: 'var(--color-ink)', marginBottom: '5px' }}
            >
              Harvest Age <span style={{ color: '#A63D24' }}>*</span>
            </label>
            <select
              id="harvest_age"
              value={formData.harvest_age}
              onChange={(e) => setFormData({ ...formData, harvest_age: e.target.value })}
              style={{
                width: '100%',
                padding: '8px 10px',
                fontSize: '13px',
                border: `1px solid ${errors.harvest_age ? '#A63D24' : 'var(--color-line)'}`,
                borderRadius: '3px',
                backgroundColor: '#FFFFFF',
                color: 'var(--color-ink)',
              }}
            >
              <option value="<3">&lt; 3 days since harvest</option>
              <option value="3-4">3–4 days since harvest (+5 risk points)</option>
              <option value="5-7">5–7 days since harvest (+10 risk points)</option>
              <option value="7+">7+ days since harvest (+10 risk points)</option>
            </select>
            {errors.harvest_age && (
              <span style={{ fontSize: '11px', color: '#A63D24', marginTop: '3px', display: 'block' }}>
                {errors.harvest_age}
              </span>
            )}
            <span style={{ fontSize: '11px', color: 'var(--color-muted)', marginTop: '4px', display: 'block' }}>
              Values matching backend rules: 3-4, 5-7, 7+ contribute to risk calculations.
            </span>
          </div>
        </div>
      </section>

      {/* Region 2: Storage Context (Optional) */}
      <section
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--color-line)',
          borderRadius: '6px',
          padding: '24px',
          boxShadow: 'var(--shadow-subtle)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div>
            <h2 style={{ fontSize: '17px', fontWeight: 600, color: 'var(--color-ink)', margin: 0 }}>
              2. Storage & Environmental Context
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--color-muted)', margin: '2px 0 0 0' }}>
              Optional context used by backend rule engine for contextual risk adjustment
            </p>
          </div>
          <ProvenanceBadge kind="calculated" customText="Used in Risk Engine" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '18px' }}>
          {/* Storage Location */}
          <div>
            <label
              htmlFor="storage_location"
              style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: 'var(--color-ink)', marginBottom: '5px' }}
            >
              Storage Environment
            </label>
            <select
              id="storage_location"
              value={formData.storage_location}
              onChange={(e) => setFormData({ ...formData, storage_location: e.target.value })}
              style={{
                width: '100%',
                padding: '8px 10px',
                fontSize: '13px',
                border: '1px solid var(--color-line)',
                borderRadius: '3px',
                backgroundColor: '#FFFFFF',
                color: 'var(--color-ink)',
              }}
            >
              <option value="">(None / Controlled)</option>
              <option value="open">Open Field / Ambient (+5 risk points)</option>
              <option value="transport">In Transport (+5 risk points)</option>
              <option value="market">Market Stall / Floor (+5 risk points)</option>
              <option value="cold_storage">Cold Storage (Controlled)</option>
            </select>
            <span style={{ fontSize: '11px', color: 'var(--color-muted)', marginTop: '4px', display: 'block' }}>
              Recognized rule values: open, transport, market.
            </span>
          </div>

          {/* Temperature */}
          <div>
            <label
              htmlFor="temperature"
              style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: 'var(--color-ink)', marginBottom: '5px' }}
            >
              Storage Temperature (°C)
            </label>
            <input
              id="temperature"
              type="number"
              step="any"
              value={formData.temperature}
              onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
              placeholder="e.g. 24.5"
              style={{
                width: '100%',
                padding: '8px 10px',
                fontSize: '13px',
                border: '1px solid var(--color-line)',
                borderRadius: '3px',
                backgroundColor: '#FFFFFF',
                color: 'var(--color-ink)',
              }}
              className="tabular-numbers"
            />
            <span style={{ fontSize: '11px', color: 'var(--color-muted)', marginTop: '4px', display: 'block' }}>
              Rule thresholds: ≥30°C (+20 pts), ≥27°C (+10 pts), ≤10°C (+3 pts).
            </span>
          </div>

          {/* Humidity */}
          <div>
            <label
              htmlFor="humidity"
              style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: 'var(--color-ink)', marginBottom: '5px' }}
            >
              Humidity Condition
            </label>
            <select
              id="humidity"
              value={formData.humidity}
              onChange={(e) => setFormData({ ...formData, humidity: e.target.value })}
              style={{
                width: '100%',
                padding: '8px 10px',
                fontSize: '13px',
                border: '1px solid var(--color-line)',
                borderRadius: '3px',
                backgroundColor: '#FFFFFF',
                color: 'var(--color-ink)',
              }}
            >
              <option value="">(Standard / Unspecified)</option>
              <option value="high">High humidity (+10 risk points)</option>
              <option value="low">Low humidity (+5 risk points)</option>
            </select>
            <span style={{ fontSize: '11px', color: 'var(--color-muted)', marginTop: '4px', display: 'block' }}>
              Recognized rule strings: "high" and "low".
            </span>
          </div>
        </div>
      </section>

      {/* Region 3: Produce Images Intake */}
      <section
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--color-line)',
          borderRadius: '6px',
          padding: '24px',
          boxShadow: 'var(--shadow-subtle)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div>
            <h2 style={{ fontSize: '17px', fontWeight: 600, color: 'var(--color-ink)', margin: 0 }}>
              3. Chili Images <span style={{ color: '#A63D24' }}>*</span>
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--color-muted)', margin: '2px 0 0 0' }}>
              Submitted as repeated <code style={{ fontFamily: 'var(--font-mono)' }}>images</code> fields in multipart form data
            </p>
          </div>
          <ProvenanceBadge kind="model" customText="Inference Input" />
        </div>

        {hideDropzone ? (
          <p style={{ fontSize: '13.5px', color: errors.images ? 'var(--color-error)' : 'var(--color-muted)' }}>
            {uploadedImages.length > 0
              ? `${uploadedImages.length} image${uploadedImages.length === 1 ? '' : 's'} from the intake tray above will be sent.`
              : errors.images ?? 'No images yet — add chili images in step 1.'}
          </p>
        ) : (
          <ImageDropzone error={errors.images} />
        )}
      </section>

      {/* Region 4: Notes */}
      <section
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--color-line)',
          borderRadius: '6px',
          padding: '24px',
          boxShadow: 'var(--shadow-subtle)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div>
            <h2 style={{ fontSize: '17px', fontWeight: 600, color: 'var(--color-ink)', margin: 0 }}>
              4. Operational Notes
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--color-muted)', margin: '2px 0 0 0' }}>
              Optional context field echoed into the final response
            </p>
          </div>
          <ProvenanceBadge kind="user" customText="Echoed Only" />
        </div>

        <textarea
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          rows={3}
          placeholder="Additional batch observations or handling context..."
          style={{
            width: '100%',
            padding: '10px 12px',
            fontSize: '13px',
            border: '1px solid var(--color-line)',
            borderRadius: '3px',
            backgroundColor: '#FFFFFF',
            color: 'var(--color-ink)',
            resize: 'vertical',
          }}
        />
      </section>

      {/* Submission Control Bar */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--color-line)',
          borderRadius: '6px',
          padding: '20px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          boxShadow: 'var(--shadow-subtle)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-ink)' }}>
              Ready to submit batch?
            </span>
            <span
              style={{
                fontSize: '11px',
                backgroundColor: inferenceAvailable ? '#E6F0E8' : '#FFF1EE',
                color: inferenceAvailable ? 'var(--color-forest)' : '#A63D24',
                fontWeight: 600,
                padding: '1px 6px',
                borderRadius: '3px',
                border: `1px solid ${inferenceAvailable ? '#C1C8C1' : '#FFB4A4'}`,
              }}
            >
              {inferenceAvailable ? 'Inference Enabled' : 'Inference Blocked'}
            </span>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--color-muted)', margin: '3px 0 0 0' }}>
            {inferenceAvailable
              ? 'Submits multipart form to POST /api/analyze and waits for inference.'
              : 'Submission is disabled because models/circulens_quality_efficientnet_b0_finetuned.pth is absent in this repository.'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            type="button"
            onClick={() => {
              setFormData({
                crop_type: 'Chili',
                quantity: '25.0',
                harvest_age: '3-4',
                storage_location: 'market',
                temperature: '28.0',
                humidity: 'high',
                notes: '',
              });
              setErrors({});
            }}
            style={{
              padding: '9px 16px',
              fontSize: '13px',
              color: 'var(--color-muted)',
              backgroundColor: 'transparent',
              border: '1px solid var(--color-line)',
              borderRadius: '3px',
              cursor: 'pointer',
            }}
          >
            Reset Form
          </button>

          <button
            type="submit"
            disabled={!inferenceAvailable || isAnalyzing}
            title={
              !inferenceAvailable
                ? 'Model inference is disabled because the checkpoint is absent from this checkout'
                : 'Submit batch for analysis'
            }
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 22px',
              fontSize: '13.5px',
              fontWeight: 600,
              backgroundColor: inferenceAvailable ? 'var(--color-forest)' : '#C1C8C1',
              color: inferenceAvailable ? '#FFFFFF' : '#414843',
              border: 'none',
              borderRadius: '3px',
              cursor: inferenceAvailable && !isAnalyzing ? 'pointer' : 'not-allowed',
              opacity: inferenceAvailable ? 1 : 0.8,
              transition: 'background-color 150ms ease',
            }}
          >
            <span>{isAnalyzing ? 'Analyzing Batch...' : 'Run Batch Analysis'}</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </form>
  );
};

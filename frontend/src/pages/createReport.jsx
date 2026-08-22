import { useMemo, useState } from 'react';
import { api } from '../lib/api';
import { uploadReportImage } from '../lib/cloudinary';
import { logger } from '../lib/logger';
import { validateReportForm } from '../lib/validation';

export default function CreateReport() {
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(/** @type {File | null} */ (null));
  const [errors, setErrors] = useState(/** @type {Record<string, string>} */ ({}));
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState(null);

  const descriptionCount = useMemo(() => description.trim().length, [description]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSuccess(false);
    setServerError(null);

    const form = { location, description, image };
    const validationErrors = validateReportForm(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      const imageUrl = await uploadReportImage(image);
      await api.post('/reports', {
        title: `Waste reported at ${location.trim()}`,
        description: description.trim(),
        location: location.trim(),
        imageUrl,
      });
      setSuccess(true);
      setLocation('');
      setDescription('');
      setImage(null);
      logger.info('report_submitted');
    } catch (err) {
      const message =
        err.code === 'upload_not_configured'
          ? err.message
          : err.response?.data?.message || 'Could not submit report. Please try again.';
      setServerError(message);
      logger.error('report_submission_failed', { status: err.response?.status });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page">
      <h1>Report waste</h1>
      <p>Spotted dumped waste in your area? Report it so it can be cleaned up.</p>

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="location">Location</label>
          <input
            id="location"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="Street, area or landmark"
          />
          {errors.location && <p className="field-error" role="alert">{errors.location}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            rows={5}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Describe the waste, how long it has been there, and anything else relevant"
          />
          <p className="char-count">{descriptionCount} characters (minimum 20)</p>
          {errors.description && <p className="field-error" role="alert">{errors.description}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="image">Photo</label>
          <input
            id="image"
            type="file"
            accept="image/*"
            onChange={(event) => setImage(event.target.files?.[0] || null)}
          />
          {errors.image && <p className="field-error" role="alert">{errors.image}</p>}
        </div>

        {serverError && <p className="field-error" role="alert">{serverError}</p>}
        {success && <p className="field-success" role="status">Report submitted. Thank you!</p>}

        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Submitting…' : 'Submit report'}
        </button>
      </form>
    </section>
  );
}

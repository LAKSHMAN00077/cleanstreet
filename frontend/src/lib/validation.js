const MIN_DESCRIPTION_LENGTH = 20;

export function validateReportForm({ location, description, image }) {
  const errors = {};
  if (!location || !location.trim()) {
    errors.location = 'Location is required';
  }
  if (!description || description.trim().length < MIN_DESCRIPTION_LENGTH) {
    errors.description = `Description must be at least ${MIN_DESCRIPTION_LENGTH} characters`;
  }
  if (!image) {
    errors.image = 'A photo of the waste is required';
  }
  return errors;
}

export function isReportFormValid(form) {
  return Object.keys(validateReportForm(form)).length === 0;
}

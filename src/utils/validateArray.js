export const MIN_ARRAY_SIZE = 2;
export const MAX_ARRAY_SIZE = 100;
export const MAX_ABS_VALUE = 9999;

/**
 * Parses and validates a comma-separated string of integers.
 * Returns { valid, values, error }.
 */
export function parseCustomArray(rawInput) {
  if (typeof rawInput !== 'string') {
    return { valid: false, values: [], error: 'Please enter comma-separated integers.' };
  }

  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { valid: false, values: [], error: 'Input cannot be empty. Example: 42, 17, 8, 91, 25' };
  }

  const tokens = trimmed.split(',').map((token) => token.trim());

  if (tokens.some((token) => token === '')) {
    return {
      valid: false,
      values: [],
      error: 'Remove empty entries or trailing commas. Example: 12, -4, 30, 8',
    };
  }

  const values = [];

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    // Allow optional leading minus sign followed strictly by digits
    if (!/^-?\d+$/.test(token)) {
      return {
        valid: false,
        values: [],
        error: `"${token}" is not a valid integer. Use whole numbers separated by commas.`,
      };
    }

    const num = Number(token);
    if (!Number.isSafeInteger(num) || Math.abs(num) > MAX_ABS_VALUE) {
      return {
        valid: false,
        values: [],
        error: `"${token}" is out of range. Keep integers between -${MAX_ABS_VALUE} and ${MAX_ABS_VALUE}.`,
      };
    }

    values.push(num);
  }

  if (values.length < MIN_ARRAY_SIZE) {
    return {
      valid: false,
      values: [],
      error: `Enter at least ${MIN_ARRAY_SIZE} integers to visualize sorting.`,
    };
  }

  if (values.length > MAX_ARRAY_SIZE) {
    return {
      valid: false,
      values: [],
      error: `Maximum allowed array size is ${MAX_ARRAY_SIZE} elements (received ${values.length}).`,
    };
  }

  return { valid: true, values, error: '' };
}

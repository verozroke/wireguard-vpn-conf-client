export const toFilterOptions = (values: string[]) =>
  [...new Set(values)].map((value) => ({ label: value, value }))

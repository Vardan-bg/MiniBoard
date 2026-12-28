export const formatDate = (date: string | null) => {
  if (!date) return null;
  const formatter = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });
  return formatter.format(new Date(date));
};

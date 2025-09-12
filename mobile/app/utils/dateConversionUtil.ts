export default function dateConversion(date: string) {
  const convertedDate = new Date(date).toLocaleDateString();
  return convertedDate;
}
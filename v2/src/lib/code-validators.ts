
export function acceptCoCode(line: string) {
  const CO_CODE = /^CO\d{11}$/;
  const code = line.trim().toUpperCase();
  return CO_CODE.test(code) ? code : null;
}

export function acceptNumberCode(line: string) {
  const code = line.trim();
  return /^\d+$/.test(code) ? code : null;
}

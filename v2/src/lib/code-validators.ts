
export function acceptCoCode(line: string) {
  const CO_CODE = /^CO\d{11}$/;
  const code = line.trim().toUpperCase();
  return CO_CODE.test(code) ? code : null;
}

export function acceptSoCode(line: string) {
  const SO_CODE = /^SO\d{8,}$/;
  const code = line.trim().toUpperCase();
  return SO_CODE.test(code) ? code : null;
}

export function acceptPdCode(line: string) {
  const PD_CODE = /^PD\d{9}$/;
  const code = line.trim().toUpperCase();
  return PD_CODE.test(code) ? code : null;
}

export function acceptBpCode(line: string) {
  const BP_CODE = /^BP.{9,}$/;
  const code = line.trim().toUpperCase();
  return BP_CODE.test(code) ? code : null;
}

export function acceptNonEmptyCode(line: string) {
  const code = line.trim();
  return code === "" ? null : code;
}

export function acceptNumberCode(line: string) {
  const code = line.trim();
  return /^\d+$/.test(code) ? code : null;
}

export function acceptStoredNumberCode(line: string) {
  const code = line.trim();
  return /^(?:0|[1-9]\d*)\.0000[0-5]\d[0-5]\d\d{2}$/.test(code) ? code : null;
}

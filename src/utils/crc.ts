export interface CrcStep {
  position: number;
  windowBits: string;
  xorBits: string;
  resultBits: string;
  quotientBit: '0' | '1';
}

export interface CrcCalculation {
  dataBits: string;
  generator: string;
  paddedData: string;
  fcs: string;
  transmitted: string;
  steps: CrcStep[];
}

export function normalizeBits(input: string, fallback: string): string {
  const cleaned = input.replace(/[^01]/g, '');
  return cleaned.length > 0 ? cleaned : fallback;
}

export function computeMod2Division(dividend: string, divisor: string): {
  remainder: string;
  steps: CrcStep[];
} {
  const k = divisor.length;
  const working = dividend.split('');
  const steps: CrcStep[] = [];

  for (let i = 0; i <= working.length - k; i++) {
    const windowBits = working.slice(i, i + k).join('');
    const qBit: '0' | '1' = working[i] === '1' ? '1' : '0';
    const xorBits = qBit === '1' ? divisor : '0'.repeat(k);

    for (let j = 0; j < k; j++) {
      working[i + j] = working[i + j] === xorBits[j] ? '0' : '1';
    }

    steps.push({
      position: i,
      windowBits,
      xorBits,
      resultBits: working.slice(i, i + k).join(''),
      quotientBit: qBit,
    });
  }

  return {
    remainder: working.slice(working.length - (k - 1)).join(''),
    steps,
  };
}

export function calculateCrc(rawData: string, rawGen: string): CrcCalculation {
  const dataBits = normalizeBits(rawData, '1011001').slice(0, 10);
  const generator = normalizeBits(rawGen, '1101').replace(/^0+/, '') || '1101';
  const safeGen = generator.length < 2 ? '1101' : generator;
  const zeroPad = '0'.repeat(safeGen.length - 1);
  const paddedData = dataBits + zeroPad;
  const { remainder, steps } = computeMod2Division(paddedData, safeGen);

  return {
    dataBits,
    generator: safeGen,
    paddedData,
    fcs: remainder,
    transmitted: dataBits + remainder,
    steps,
  };
}

export function flipBitAt(bits: string, index: number): string {
  if (index < 0 || index >= bits.length) return bits;
  const arr = bits.split('');
  arr[index] = arr[index] === '1' ? '0' : '1';
  return arr.join('');
}

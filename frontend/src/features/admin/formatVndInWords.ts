const digits = [
  "không",
  "một",
  "hai",
  "ba",
  "bốn",
  "năm",
  "sáu",
  "bảy",
  "tám",
  "chín",
];

const groupUnits = ["", "nghìn", "triệu", "tỷ", "nghìn tỷ", "triệu tỷ"];

function readThreeDigits(value: number, includeHundreds: boolean) {
  const hundreds = Math.floor(value / 100);
  const tens = Math.floor(value / 10) % 10;
  const units = value % 10;
  const words: string[] = [];

  if (hundreds > 0 || includeHundreds) {
    words.push(`${digits[hundreds]} trăm`);
  }

  if (tens > 1) {
    words.push(`${digits[tens]} mươi`);
    if (units === 1) words.push("mốt");
    else if (units === 4) words.push("tư");
    else if (units === 5) words.push("lăm");
    else if (units > 0) words.push(digits[units]);
  } else if (tens === 1) {
    words.push("mười");
    if (units === 5) words.push("lăm");
    else if (units > 0) words.push(digits[units]);
  } else if (units > 0) {
    if (hundreds > 0 || includeHundreds) words.push("lẻ");
    words.push(digits[units]);
  }

  return words.join(" ");
}

export function formatVndInWords(amount: number | undefined) {
  if (amount === undefined || !Number.isSafeInteger(amount) || amount < 0) {
    return "";
  }
  if (amount === 0) return "Không đồng";

  const groups: number[] = [];
  let remaining = amount;

  while (remaining > 0) {
    groups.push(remaining % 1000);
    remaining = Math.floor(remaining / 1000);
  }

  const highestGroup = groups.length - 1;
  const words = groups
    .map((group, index) => {
      if (group === 0) return "";
      const includeHundreds = index < highestGroup && group < 100;
      const groupWords = readThreeDigits(group, includeHundreds);
      const unit = groupUnits[index];
      return unit ? `${groupWords} ${unit}` : groupWords;
    })
    .filter(Boolean)
    .reverse()
    .join(" ");

  return `${words.charAt(0).toLocaleUpperCase("vi-VN")}${words.slice(1)} đồng`;
}

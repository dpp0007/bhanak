import bn from "./bn.json";
import en from "./en.json";
import gu from "./gu.json";
import hi from "./hi.json";
import kn from "./kn.json";
import ml from "./ml.json";
import mr from "./mr.json";
import od from "./od.json";
import pa from "./pa.json";
import ta from "./ta.json";
import te from "./te.json";
import { DEFAULT_LANGUAGE, isLanguageCode, type LanguageCode } from "@/lib/languages";
import { useStoredValue } from "@/lib/useStoredValue";

export type MessageKey = keyof typeof en;
export type Translate = (key: MessageKey, values?: Record<string, string | number>) => string;

// en and hi are written by hand. The others come from `npm run translate`.
const MESSAGES: Record<LanguageCode, Record<MessageKey, string>> = {
  "hi-IN": hi,
  "en-IN": en,
  "bn-IN": bn,
  "ta-IN": ta,
  "te-IN": te,
  "mr-IN": mr,
  "gu-IN": gu,
  "kn-IN": kn,
  "ml-IN": ml,
  "pa-IN": pa,
  "od-IN": od,
};

export function translator(language: LanguageCode): Translate {
  return (key, values) =>
    MESSAGES[language][key].replace(/\{(\w+)\}/g, (all, name) => String(values?.[name] ?? all));
}

export function useLanguage() {
  const [stored, setLanguage] = useStoredValue("bhanak.language", "");
  const picked = isLanguageCode(stored) ? stored : null;
  const language = picked ?? DEFAULT_LANGUAGE;
  return { language, picked, setLanguage, t: translator(language) };
}

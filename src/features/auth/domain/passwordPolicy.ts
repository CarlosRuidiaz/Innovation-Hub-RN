// La regla de contraseñas de Roble: al menos 8 caracteres, con mayuscula,
// minuscula, numero y uno de `! @ # $ _ -`. El servidor la exige al crear la
// cuenta; aqui esta para avisar antes de salir a la red.
const RULES: readonly { label: string; test: (password: string) => boolean }[] = [
  { label: "al menos 8 caracteres", test: (p) => p.length >= 8 },
  { label: "una mayúscula", test: (p) => /[A-Z]/.test(p) },
  { label: "una minúscula", test: (p) => /[a-z]/.test(p) },
  { label: "un número", test: (p) => /[0-9]/.test(p) },
  { label: "un símbolo (! @ # $ _ -)", test: (p) => /[!@#$_-]/.test(p) },
];

// Lo que le falta a la contraseña; vacio si cumple la regla.
export const missingPasswordRules = (password: string): string[] =>
  RULES.filter((rule) => !rule.test(password)).map((rule) => rule.label);

export type AuthSession = {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
};

export type CustomerRegistrationInput = {
  email: string;
  firstName: string;
  lastName: string;
  nationality: string;
  phoneNumber: string;
  dateOfBirth: string | null;
  password: string;
};

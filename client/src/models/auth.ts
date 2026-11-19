export interface AuthUser {
  id: string;
  email: string;
  userName: string;
  roles: string[];
  token: string;
}

export interface LoginValues {
  email: string;
  password: string;
}

export interface RegisterValues {
  email: string;
  userName: string;
  password: string;
}

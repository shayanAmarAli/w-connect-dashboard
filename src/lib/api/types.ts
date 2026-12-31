// Shapes shared by every dashboard area (docs/mobile-api-contract.md in wakeel-connect-backend). Money is whole PKR,
// timestamps are UTC ISO strings (render in Asia/Karachi), enums are snake_case. Optional fields can be absent: the
// backend omits nulls on some records. Each area keeps its own response types next to its API calls in src/lib/api/.

export type UserRole = "client" | "lawyer" | "admin" | "super_admin";

export type User = {
  id: string;
  name?: string | null;
  mobile?: string | null;
  role: UserRole;
  email?: string | null;
  photoUrl?: string | null;
  profileComplete: boolean;
  emailVerified?: boolean;
};

export type AuthResult = {
  accessToken: string;
  accessTokenExpiresInSeconds: number;
  refreshToken: string;
  newUser: boolean;
  user: User;
};

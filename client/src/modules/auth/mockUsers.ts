import { nanoid } from "nanoid";

export type MockUser = {
  id: string;
  name: string;
  phone: string;
  userType: "student" | "driver";
};

type DriverProfile = {
  userId: string;
  vehicleNumber: string;
  licenseNumber: string;
};

const users: MockUser[] = [
  {
    id: "9853540d-b8af-42ed-b54d-51e23de25613",
    name: "hareKrishna",
    phone: "1234567890",
    userType: "student",
  },
  {
    id: "76c52565-f719-4918-87ca-8403fa34ce97",
    name: "hi",
    phone: "1234567899",
    userType: "driver",
  },
  {
    id: "eb9ffecb-9def-4f8c-8907-0d97277bafb5",
    name: "hi",
    phone: "1234567891",
    userType: "student",
  },
  {
    id: "6cb4ce58-4776-4706-904b-e40dbfa9fdc1",
    name: "driver",
    phone: "0987654321",
    userType: "driver",
  },
];

const driverProfiles: DriverProfile[] = [
  {
    userId: "76c52565-f719-4918-87ca-8403fa34ce97",
    vehicleNumber: "AP 27 BP 3436",
    licenseNumber: "7654321234",
  },
  {
    userId: "6cb4ce58-4776-4706-904b-e40dbfa9fdc1",
    vehicleNumber: "QW 12 QW 1234",
    licenseNumber: "1234567890",
  },
];

const normalise = (value: string) => value.replace(/[^0-9]/g, "");

export class MockAuthError extends Error {
  constructor(
    message: string,
    public readonly code: "NOT_FOUND" | "WRONG_PORTAL" | "ALREADY_EXISTS" = "NOT_FOUND",
  ) {
    super(message);
  }
}

export function authenticateUser(phone: string, expectedType: MockUser["userType"]): MockUser {
  const normalised = normalise(phone);
  const match = users.find((user) => normalise(user.phone) === normalised);

  if (!match) {
    throw new MockAuthError("User not found", "NOT_FOUND");
  }

  if (match.userType !== expectedType) {
    throw new MockAuthError("Wrong portal", "WRONG_PORTAL");
  }

  return match;
}

export function registerStudent(input: { name: string; phone: string }) {
  const normalised = normalise(input.phone);
  const exists = users.find((user) => normalise(user.phone) === normalised);
  if (exists) {
    throw new MockAuthError("User already exists", "ALREADY_EXISTS");
  }

  const user: MockUser = {
    id: `STU-${nanoid(8)}`,
    name: input.name.trim(),
    phone: input.phone.trim(),
    userType: "student",
  };

  users.push(user);
  return user;
}

export function registerDriver(input: {
  name: string;
  phone: string;
  vehicleNumber: string;
  licenseNumber: string;
}) {
  const normalised = normalise(input.phone);
  const exists = users.find((user) => normalise(user.phone) === normalised);
  if (exists) {
    throw new MockAuthError("User already exists", "ALREADY_EXISTS");
  }

  const user: MockUser = {
    id: `DRV-${nanoid(8)}`,
    name: input.name.trim(),
    phone: input.phone.trim(),
    userType: "driver",
  };

  users.push(user);
  driverProfiles.push({
    userId: user.id,
    vehicleNumber: input.vehicleNumber.trim().toUpperCase().replace(/\s+/g, " "),
    licenseNumber: input.licenseNumber.trim().toUpperCase(),
  });

  return { user };
}

export function getDriverProfile(userId: string) {
  return driverProfiles.find((profile) => profile.userId === userId) ?? null;
}

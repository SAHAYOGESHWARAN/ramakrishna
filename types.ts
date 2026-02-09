
export enum UserRole {
  ADMIN = 'ADMIN',
  SECURITY = 'SECURITY',
  EMPLOYEE = 'EMPLOYEE',
  VISITOR = 'VISITOR'
}

export enum VisitStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  CHECKED_IN = 'CHECKED_IN',
  CHECKED_OUT = 'CHECKED_OUT'
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  department: string;
  role: string;
}

export interface Visitor {
  id: string;
  name: string;
  phone: string;
  idProof: string;
  purpose: string;
  hostId: string;
  hostName: string;
  photoUrl?: string;
  checkInTime?: string;
  checkOutTime?: string;
  status: VisitStatus;
  requestedAt: string;
}

export interface Department {
  id: string;
  name: string;
}

export interface AuthenticatedUser {
  id: string;
  name: string;
  role: UserRole;
  email?: string;
}

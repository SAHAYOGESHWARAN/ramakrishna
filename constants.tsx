
import { Employee, Department, Visitor, VisitStatus } from './types';

export const DEPARTMENTS: Department[] = [
  { id: '1', name: 'Human Resources' },
  { id: '2', name: 'Engineering' },
  { id: '3', name: 'Marketing' },
  { id: '4', name: 'Operations' },
  { id: '5', name: 'Legal' },
];

export const EMPLOYEES: Employee[] = [
  { id: 'e1', name: 'Alice Johnson', email: 'alice@company.com', department: 'Engineering', role: 'Lead Developer' },
  { id: 'e2', name: 'Bob Smith', email: 'bob@company.com', department: 'Human Resources', role: 'HR Manager' },
  { id: 'e3', name: 'Charlie Davis', email: 'charlie@company.com', department: 'Operations', role: 'Project Coordinator' },
  { id: 'e4', name: 'Diana Prince', email: 'diana@company.com', department: 'Marketing', role: 'CMO' },
];

export const MOCK_VISITORS: Visitor[] = [
  {
    id: 'v1',
    name: 'John Doe',
    phone: '555-0101',
    idProof: 'DL-12345',
    purpose: 'Interview',
    hostId: 'e2',
    hostName: 'Bob Smith',
    status: VisitStatus.CHECKED_IN,
    checkInTime: '2024-05-20T09:00:00Z',
    requestedAt: '2024-05-20T08:30:00Z'
  },
  {
    id: 'v2',
    name: 'Jane Roe',
    phone: '555-0102',
    idProof: 'PASSPORT-99',
    purpose: 'Vendor Meeting',
    hostId: 'e1',
    hostName: 'Alice Johnson',
    status: VisitStatus.PENDING,
    requestedAt: '2024-05-20T10:15:00Z'
  },
  {
    id: 'v3',
    name: 'Michael Scott',
    phone: '555-0199',
    idProof: 'ID-420',
    purpose: 'Consultation',
    hostId: 'e3',
    hostName: 'Charlie Davis',
    status: VisitStatus.CHECKED_OUT,
    checkInTime: '2024-05-19T14:00:00Z',
    checkOutTime: '2024-05-19T16:30:00Z',
    requestedAt: '2024-05-19T13:45:00Z'
  }
];

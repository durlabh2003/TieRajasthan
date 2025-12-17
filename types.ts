export enum Role {
  CITIZEN = 'CITIZEN',
  OFFICER = 'OFFICER', // Field Executive
  ADMIN = 'ADMIN', // Branch Operator
  SUPER_ADMIN = 'SUPER_ADMIN' // City Administrator
}

export enum Category {
  ROADS = 'Roads & Potholes',
  SANITATION = 'Garbage & Sanitation',
  ELECTRICAL = 'Streetlights & Electrical',
  WATER = 'Water Supply',
  TRAFFIC = 'Traffic & Signals',
  OTHER = 'Other'
}

export enum Status {
  REPORTED = 'Reported', // Citizen submitted
  ASSIGNED = 'Assigned', // Branch Op assigned to Field Exec
  IN_PROGRESS = 'In Progress', // Field Exec started work
  AWAITING_APPROVAL = 'Awaiting Approval', // Field Exec finished, waiting for Branch Op
  RESOLVED = 'Resolved', // Branch Op approved
  REJECTED = 'Rejected' // Branch Op rejected
}

export enum Urgency {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  CRITICAL = 'Critical'
}

export interface Location {
  lat: number;
  lng: number;
  address: string;
}

export interface Comment {
  id: string;
  author: string;
  text: string;
  timestamp: string;
}

export interface Complaint {
  id: string;
  title: string;
  description: string;
  category: Category;
  urgency: Urgency;
  status: Status;
  location: Location;
  imageUrl?: string;
  resolvedImageUrl?: string;
  createdAt: string;
  updatedAt: string;
  assignedOfficerId?: string;
  rejectionReason?: string;
  comments: Comment[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar: string;
}
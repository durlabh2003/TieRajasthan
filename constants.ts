import { Category, Complaint, Role, Status, Urgency, User } from './types';

export const MOCK_USERS: User[] = [
  // Field Executives (FE)
  { id: 'fe1', name: 'Field Officer 1', email: 'user_1.fe@gmail.com', role: Role.OFFICER, avatar: 'https://ui-avatars.com/api/?name=FO+1&background=0D9488&color=fff' },
  { id: 'fe2', name: 'Field Officer 2', email: 'user_2.fe@gmail.com', role: Role.OFFICER, avatar: 'https://ui-avatars.com/api/?name=FO+2&background=0D9488&color=fff' },
  { id: 'fe3', name: 'Field Officer 3', email: 'user_3fe@gmail.com', role: Role.OFFICER, avatar: 'https://ui-avatars.com/api/?name=FO+3&background=0D9488&color=fff' },
  { id: 'fe4', name: 'Field Officer 4', email: 'user_4.fe@gmail.com', role: Role.OFFICER, avatar: 'https://ui-avatars.com/api/?name=FO+4&background=0D9488&color=fff' },
  { id: 'fe5', name: 'Field Officer 5', email: 'user_5.fe@gmail.com', role: Role.OFFICER, avatar: 'https://ui-avatars.com/api/?name=FO+5&background=0D9488&color=fff' },

  // Branch Operators (BO)
  { id: 'bo1', name: 'Branch Operator 1', email: 'user_6.bo@gmail.com', role: Role.ADMIN, avatar: 'https://ui-avatars.com/api/?name=BO+1&background=4F46E5&color=fff' },
  { id: 'bo2', name: 'Branch Operator 2', email: 'user_7.bo@gmail.com', role: Role.ADMIN, avatar: 'https://ui-avatars.com/api/?name=BO+2&background=4F46E5&color=fff' },
  { id: 'bo3', name: 'Branch Operator 3', email: 'user_8.bo@gmail.com', role: Role.ADMIN, avatar: 'https://ui-avatars.com/api/?name=BO+3&background=4F46E5&color=fff' },
  { id: 'bo4', name: 'Branch Operator 4', email: 'user_9.bo@gmail.com', role: Role.ADMIN, avatar: 'https://ui-avatars.com/api/?name=BO+4&background=4F46E5&color=fff' },
  { id: 'bo5', name: 'Branch Operator 5', email: 'user_10.bo@gmail.com', role: Role.ADMIN, avatar: 'https://ui-avatars.com/api/?name=BO+5&background=4F46E5&color=fff' },

  // City Administrator
  { id: 'adm1', name: 'City Administrator', email: 'user_11.admin@gmail.com', role: Role.SUPER_ADMIN, avatar: 'https://ui-avatars.com/api/?name=CA&background=111827&color=fff' },
];

export const INITIAL_COMPLAINTS: Complaint[] = [
  {
    id: 'c1',
    title: 'Deep Pothole on Main St',
    description: 'A very large pothole has formed near the school crossing. Dangerous for bikes.',
    category: Category.ROADS,
    urgency: Urgency.HIGH,
    status: Status.ASSIGNED,
    location: { lat: 34.0522, lng: -118.2437, address: '123 Main St, Downtown' },
    imageUrl: 'https://picsum.photos/seed/pothole/400/300',
    createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
    updatedAt: new Date(Date.now() - 43200000).toISOString(),
    assignedOfficerId: 'fe1',
    comments: []
  },
  {
    id: 'c2',
    title: 'Broken Streetlight',
    description: 'Streetlight blinking and mostly off at night. Unsafe area.',
    category: Category.ELECTRICAL,
    urgency: Urgency.MEDIUM,
    status: Status.REPORTED,
    location: { lat: 34.0542, lng: -118.2467, address: '45 Elm Ave' },
    imageUrl: 'https://picsum.photos/seed/light/400/300',
    createdAt: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
    updatedAt: new Date(Date.now() - 172800000).toISOString(),
    comments: []
  },
  {
    id: 'c3',
    title: 'Garbage Pileup',
    description: 'Trash has not been collected for 3 days. Bad smell.',
    category: Category.SANITATION,
    urgency: Urgency.HIGH,
    status: Status.RESOLVED,
    location: { lat: 34.0512, lng: -118.2417, address: '88 Oak Lane' },
    imageUrl: 'https://picsum.photos/seed/trash/400/300',
    resolvedImageUrl: 'https://picsum.photos/seed/clean/400/300',
    createdAt: new Date(Date.now() - 432000000).toISOString(), // 5 days ago
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    assignedOfficerId: 'fe2',
    comments: []
  }
];
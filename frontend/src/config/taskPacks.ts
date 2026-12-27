import { TaskPackModel } from '../types/inspection';

export const DEFAULT_TASK_PACK: TaskPackModel[] = [
  {
    id: 'scooter-urban-ev',
    brand: 'Aether Motors',
    model: 'Urban E-125',
    vehicleType: 'scooter',
    defaultTasks: ['Side panel inspection', 'Front mudguard inspection'],
  },
  {
    id: 'scooter-city-110',
    brand: 'VeloMoto',
    model: 'City Glide 110',
    vehicleType: 'scooter',
    defaultTasks: ['Side panel inspection', 'Front mudguard inspection'],
  },
  {
    id: 'scooter-aero-150',
    brand: 'Astra Auto',
    model: 'Aero Sport 150',
    vehicleType: 'scooter',
    defaultTasks: ['Side panel inspection', 'Front mudguard inspection'],
  },
  {
    id: 'moto-commute-150',
    brand: 'Kinetix',
    model: 'Commute X150',
    vehicleType: 'motorcycle',
    defaultTasks: ['Side panel inspection', 'Front mudguard inspection'],
  },
  {
    id: 'moto-tourer-200',
    brand: 'Nordic Ride',
    model: 'Trail 200R',
    vehicleType: 'motorcycle',
    defaultTasks: ['Side panel inspection', 'Front mudguard inspection'],
  },
];

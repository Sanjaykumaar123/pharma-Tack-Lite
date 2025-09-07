

export type SupplyChainStatus = 'At Manufacturer' | 'In Transit' | 'At Pharmacy';

export type Medicine = {
  id: string;
  name: string;
  manufacturer: string;
  batchNo: string;
  mfgDate: string;
  expDate: string;
  price: number;
  onChain: boolean;
  description: string;
  supplyChainStatus: SupplyChainStatus;
  history: {
      timestamp: string;
      action: 'CREATED' | 'UPDATED';
      changes: string;
  }[];
  quantity: number;
  stockStatus: 'In Stock' | 'Low Stock' | 'Out of Stock';
};


export interface NewMedicine {
  name: string;
  manufacturer: string;
  batchNo: string;
  description: string;
  mfgDate: string;
  expDate: string;
  quantity: number;
  price: number;
}

export type UpdateMedicine = Partial<Omit<NewMedicine, 'mfgDate'>> & { supplyChainStatus?: SupplyChainStatus };


export interface SetupDetails {
  setup_name: string;
  [key: string]: string | number;
}

export interface Trade {
  id: number;
  time: string;
  pair: string;
  side: "Compra" | "Venda";
  entryPrice: number;
  result: number;
  setup: string;
  setupDetails: SetupDetails;
}

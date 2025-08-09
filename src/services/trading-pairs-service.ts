// This is a mock service that simulates fetching available trading pairs from an API.
// In a real application, you would replace this with a call to an actual API endpoint.

const MOCK_PAIRS = [
    "BTC/USDT", "ETH/USDT", "SOL/USDT", "ADA/USDT", "DOGE/USDT",
    "XRP/USDT", "DOT/USDT", "LINK/USDT", "LTC/USDT", "BCH/USDT",
    "AVAX/USDT", "MATIC/USDT", "UNI/USDT", "AAVE/USDT", "MKR/USDT",
    "COMP/USDT", "SNX/USDT", "YFI/USDT", "SUSHI/USDT", "CRV/USDT"
];

export async function getAvailablePairs(): Promise<string[]> {
    // Simulate network latency
    await new Promise(resolve => setTimeout(resolve, 500));
    return Promise.resolve(MOCK_PAIRS);
}

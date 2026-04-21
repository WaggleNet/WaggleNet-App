export type HiveReading = {
    hive_id: string;
    timestamp: string;
    temperature_c: number;
    humidity_percent: number;
  };
  
  export const fetchHiveData = async (): Promise<HiveReading[]> => {
    const response = await fetch(
      "https://fake-beehive-data-demo.s3.us-east-2.amazonaws.com/hive-data-fake.json"
    );
  
    if (!response.ok) {
      throw new Error("Failed to fetch hive data");
    }
  
    return response.json();
  };
import { useAuth } from '@/contexts/AuthContext';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, ScrollView, Text, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');

type DataPoint = {
  date: string;
  value: number;
  percent: number;
};

type HiveReading = {
  hive_id: string;
  timestamp: string;
  temperature_c: number;
  humidity_percent: number;
};

type ChartProps = {
  data: DataPoint[];
  color?: string;
};

export default function WaggleNet() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const { user, signOut, isLoading } = useAuth();
  const [hiveData, setHiveData] = useState<HiveReading[]>([]);
  const [chartData, setChartData] = useState<DataPoint[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  const weightData = [
    { date: 'Mar 23', value: 43.5, percent: 0 },
    { date: 'Mar 24', value: 45, percent: 18.75 },
    { date: 'Mar 25', value: 46, percent: 31.25 },
    { date: 'Mar 26', value: 50, percent: 81.25 },
    { date: 'Mar 27', value: 51.5, percent: 100 },
    { date: 'Mar 28', value: 50, percent: 81.25 },
    { date: 'Mar 29', value: 47, percent: 43.75 }
  ];

  useEffect(() => {
    const fetchHiveData = async () => {
      try {
        const response = await fetch(
          "https://fake-beehive-data-demo.s3.us-east-2.amazonaws.com/hive-data-fake.json"
        );
  
        const json: HiveReading[] = await response.json();
        setHiveData(json);
  
        // Convert to chart format
        const temps = json.map((item) => item.temperature_c);
  
        const min = Math.min(...temps);
        const max = Math.max(...temps);
  
        const formatted: DataPoint[] = json.map((item) => ({
          date: new Date(item.timestamp).getDate().toString(),
          value: item.temperature_c,
          percent:
            max === min
              ? 50
              : ((item.temperature_c - min) / (max - min)) * 100,
        }));
  
        setChartData(formatted);
      } catch (error) {
        console.error("Error fetching hive data:", error);
      } finally {
        setDataLoading(false);
      }
    };
  
    fetchHiveData();
  }, []);


  const SimpleChart = ({ data, color = '#EAB308' }: ChartProps) => {
    const chartWidth = width - 68;
    const chartHeight = 200;

    const values = data.map(d => d.value);
    const min = Math.min(...values);
    const max = Math.max(...values);

    const yLabels = [
      max.toFixed(1),
      ((max + min) / 2).toFixed(1),
      min.toFixed(1)
    ];

    return (
      <View style={{ height: chartHeight + 40, marginTop: 10 }}>
        {/* Y-axis labels */}
        <View style={{ position: 'absolute', left: -10, top: 0, height: chartHeight, justifyContent: 'space-between' }}>
        {yLabels.map((label, i) => (
          <Text key={i} style={{ fontSize: 12, color: '#9CA3AF' }}>
            {label}
          </Text>
        ))}
        </View>

        {/* Chart area */}
        <View style={{ marginLeft: 20, width: chartWidth, height: chartHeight, justifyContent: 'flex-end' }}>
          {/* Grid lines */}
          <View style={{ position: 'absolute', width: '100%', height: '100%', justifyContent: 'space-between' }}>
            {[0, 1, 2, 3].map((i) => (
              <View key={i} style={{ height: 1, backgroundColor: '#E5E7EB' }} />
            ))}
          </View>

          {/* Line chart - connecting lines */}
          <View style={{ position: 'absolute', width: '100%', height: chartHeight }}>
            {data.map((point, index) => {
              if (index === data.length - 1) return null;
              const nextPoint = data[index + 1];
              const dotSpacing = chartWidth / data.length;
              const x1 = (index + 0.5) * dotSpacing;
              const y1 = chartHeight - (point.percent / 100) * (chartHeight - 20);
              const y2 = chartHeight - (nextPoint.percent / 100) * (chartHeight - 20);
              const length = Math.sqrt(Math.pow(dotSpacing, 2) + Math.pow(y2 - y1, 2));
              const angle = Math.atan2(y2 - y1, dotSpacing) * (180 / Math.PI);

              return (
                <View
                  key={index}
                  style={{
                    position: 'absolute',
                    left: x1,
                    top: y1,
                    width: length,
                    height: 3,
                    backgroundColor: color,
                    transform: [{ rotate: `${angle}deg` }],
                    transformOrigin: 'left center'
                  }}
                />
              );
            })}
          </View>

          {/* Data points */}
          <View style={{ flexDirection: 'row', height: chartHeight }}>
            {data.map((point, index) => {
              const pointHeight = (point.percent / 100) * (chartHeight - 20);

              return (
                <View key={index} style={{ flex: 1, alignItems: 'center' }}>
                  <View style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: color,
                    position: 'absolute',
                    bottom: pointHeight - 4
                  }} />
                </View>
              );
            })}
          </View>
        </View>

        {/* X-axis labels */}
        <View style={{ flexDirection: 'row', marginLeft: 20, marginTop: 10 }}>
          {data.map((point, index) => (
            <Text key={index} style={{ flex: 1, fontSize: 11, color: '#9CA3AF', textAlign: 'center' }}>
              {point.date.replace('Mar ', '')}
            </Text>
          ))}
        </View>
      </View>
    );
  };

  const WeightChart = ({ data, color = '#EAB308' }: ChartProps) => {
    const chartWidth = width - 68;
    const chartHeight = 200;

    return (
      <View style={{ height: chartHeight + 40, marginTop: 10 }}>
        {/* Y-axis labels */}
        <View style={{ position: 'absolute', left: -10, top: 0, height: chartHeight, justifyContent: 'space-between' }}>
          {[53, 50, 47, 43].map((label, i) => (
            <Text key={i} style={{ fontSize: 12, color: '#9CA3AF' }}>{label}</Text>
          ))}
        </View>

        {/* Chart area */}
        <View style={{ marginLeft: 20, width: chartWidth, height: chartHeight, justifyContent: 'flex-end' }}>
          {/* Grid lines */}
          <View style={{ position: 'absolute', width: '100%', height: '100%', justifyContent: 'space-between' }}>
            {[0, 1, 2, 3].map((i) => (
              <View key={i} style={{ height: 1, backgroundColor: '#E5E7EB' }} />
            ))}
          </View>

          {/* Line chart - connecting lines */}
          <View style={{ position: 'absolute', width: '100%', height: chartHeight }}>
            {data.map((point, index) => {
              if (index === data.length - 1) return null;
              const nextPoint = data[index + 1];
              const dotSpacing = chartWidth / data.length;
              const x1 = (index + 0.5) * dotSpacing;
              const y1 = chartHeight - (point.percent / 100) * (chartHeight - 20);
              const y2 = chartHeight - (nextPoint.percent / 100) * (chartHeight - 20);
              const length = Math.sqrt(Math.pow(dotSpacing, 2) + Math.pow(y2 - y1, 2));
              const angle = Math.atan2(y2 - y1, dotSpacing) * (180 / Math.PI);

              return (
                <View
                  key={index}
                  style={{
                    position: 'absolute',
                    left: x1,
                    top: y1,
                    width: length,
                    height: 3,
                    backgroundColor: color,
                    transform: [{ rotate: `${angle}deg` }],
                    transformOrigin: 'left center'
                  }}
                />
              );
            })}
          </View>

          {/* Data points */}
          <View style={{ flexDirection: 'row', height: chartHeight }}>
            {data.map((point, index) => {
              const pointHeight = (point.percent / 100) * (chartHeight - 20);

              return (
                <View key={index} style={{ flex: 1, alignItems: 'center' }}>
                  <View style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: color,
                    position: 'absolute',
                    bottom: pointHeight - 4
                  }} />
                </View>
              );
            })}
          </View>
        </View>

        {/* X-axis labels */}
        <View style={{ flexDirection: 'row', marginLeft: 20, marginTop: 10 }}>
          {data.map((point, index) => (
            <Text key={index} style={{ flex: 1, fontSize: 11, color: '#9CA3AF', textAlign: 'center' }}>
              {point.date.replace('Mar ', '')}
            </Text>
          ))}
        </View>
      </View>
    );
  };

  if (currentPage === 'profile') {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: 'white' }}>
        <View style={{ padding: 24 }}>
          {/* Back Button */}
          <TouchableOpacity 
            onPress={() => setCurrentPage('dashboard')}
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              borderWidth: 4,
              borderColor: '#EAB308',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 32
            }}
          >
            <Text style={{ fontSize: 32, color: '#EAB308', fontWeight: 'bold' }}>←</Text>
          </TouchableOpacity>

          {/* Header */}
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            marginBottom: 48,
            paddingBottom: 24,
            borderBottomWidth: 2,
            borderBottomColor: '#E5E7EB'
          }}>
            <View style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              backgroundColor: '#EAB308',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Text style={{ fontSize: 28, color: 'white' }}>👤</Text>
            </View>
            <Text style={{ fontSize: 36, fontWeight: 'bold', color: '#EAB308' }}>
              Profile Page
            </Text>
          </View>

          {/* Profile Info */}
          <View style={{ marginBottom: 32 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 24 }}>
              <Text style={{ fontSize: 24, color: 'black', width: 128 }}>Username</Text>
              <Text style={{ fontSize: 24, color: 'black' }}>{user?.username || 'User'}</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={{ fontSize: 24, color: 'black', width: 128 }}>Email</Text>
              <Text style={{ fontSize: 24, color: 'black' }}>{user?.email || 'user@example.com'}</Text>
            </View>
          </View>

          {/* Log out Button */}
          <View style={{ alignItems: 'center', marginTop: 48 }}>
            <TouchableOpacity
              onPress={signOut}
              disabled={isLoading}
              style={{
                backgroundColor: '#EAB308',
                paddingVertical: 20,
                paddingHorizontal: 128,
                borderRadius: 24,
                opacity: isLoading ? 0.7 : 1,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {isLoading ? (
                <ActivityIndicator color="black" size="small" />
              ) : (
                <Text style={{ fontSize: 24, fontWeight: '600', color: 'black' }}>
                  Log out
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: 'white' }}>
      <View style={{ padding: 24, paddingBottom: 80 }}>
        {/* Header */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 }}>
          <View>
            <Text style={{ fontSize: 36, fontWeight: 'bold', color: 'black', marginBottom: 4 }}>
              WaggleNet
            </Text>
            <Text style={{ fontSize: 30, fontWeight: 'bold', color: '#EAB308' }}>
              John's Hive
            </Text>
          </View>
          <TouchableOpacity 
            onPress={() => setCurrentPage('profile')}
            style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              backgroundColor: '#EAB308',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Text style={{ fontSize: 28, color: 'white' }}>👤</Text>
          </TouchableOpacity>
        </View>

        {/* Stats Cards */}
        <View style={{ flexDirection: 'row', gap: 16, marginBottom: 32 }}>
          <View style={{ flex: 1, backgroundColor: '#E5E7EB', borderRadius: 24, padding: 24 }}>
            <Text style={{ fontSize: 18, color: '#374151', textAlign: 'center', marginBottom: 4 }}>
              Temperature
            </Text>
            <Text style={{ fontSize: 48, fontWeight: 'bold', color: 'black', textAlign: 'center', marginBottom: 4 }}>
              95.9°F
            </Text>
            <Text style={{ fontSize: 14, color: '#6B7280', textAlign: 'center' }}>
              +0.7° from average
            </Text>
          </View>
          <View style={{ flex: 1, backgroundColor: '#E5E7EB', borderRadius: 24, padding: 24 }}>
            <Text style={{ fontSize: 18, color: '#374151', textAlign: 'center', marginBottom: 4 }}>
              Humidity
            </Text>
            <Text style={{ fontSize: 48, fontWeight: 'bold', color: 'black', textAlign: 'center', marginBottom: 4 }}>
              72%
            </Text>
            <Text style={{ fontSize: 14, color: '#6B7280', textAlign: 'center' }}>
              -3.4% from average
            </Text>
          </View>
        </View>

        {/* Temperature Chart */}
        <View style={{ marginBottom: 32 }}>
          <Text style={{ fontSize: 24, fontWeight: 'bold', color: 'black', marginBottom: 16 }}>
            Daily Averages
          </Text>
          {dataLoading ? (
  <ActivityIndicator size="large" />
) : (
  <SimpleChart data={chartData} />
)}
        </View>

        {/* Weight Chart */}
        <View>
          <Text style={{ fontSize: 24, fontWeight: 'bold', color: 'black', marginBottom: 16 }}>
            Weight
          </Text>
          <WeightChart data={weightData} />
        </View>
      </View>
    </ScrollView>
  );
}
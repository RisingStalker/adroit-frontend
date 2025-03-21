import { useCallback, useState } from 'react'
import './App.css'
import { StockTradeData } from './models/StockTradeData'
import TreeMap from './components/TreeMap'
import LineBarChart from './components/LineBarChart'

type Aggregation = "Daily" | "Weekly" | "Monthly" | "Quarterly"
type Chart = "BarChart" | "TreeMap"


const fetchTrades = async (startTimestamp: string, minQuoteSize: number): Promise<StockTradeData[]> => {
  // TODO #1 : Fill out this method to fetch trades.
  const params = new URLSearchParams({
    startTimestamp,
    minQuoteSize: minQuoteSize.toString(),
  });

  const response = await fetch(`http://localhost:5072/api/trades?${params}`);
  if (!response.ok) {
    throw new Error('Failed to fetch trades');
  }
  const data: StockTradeData[] = await response.json();
  return data;
};

function App() {
  const [startDate, setStartDate] = useState(new Date(new Date().getFullYear() - 1, new Date().getMonth(), new Date().getDay()).toISOString().split('T')[0])
  const [minSize, setMinSize] = useState(0)
  const [aggregation, setAggregation] = useState<Aggregation>('Daily')
  const [chart, setChart] = useState<Chart>('BarChart')
  const [trades, setTrades] = useState<StockTradeData[]>([])
  const [aggregatedData, setAggregatedData] = useState<any[]>([])

  const aggregateData = (data: StockTradeData[], period: Aggregation) => {
    const aggregatedData: any[] = [];

    // Helper function to group trades by date
    const groupByDate = (timestamp: string) => {
      const date = new Date(timestamp);
      switch (period) {
        case 'Daily':
          return date.toISOString().split('T')[0]; // Group by day (yyyy-mm-dd)
        case 'Weekly':
          // Group by week (starting on Sunday)
          const startOfWeek = new Date(date.setDate(date.getDate() - date.getDay()));
          return startOfWeek.toISOString().split('T')[0]; // Group by week (yyyy-mm-dd)
        case 'Monthly':
          return `${date.getFullYear()}-${date.getMonth() + 1}`; // Group by month (yyyy-mm)
        case 'Quarterly':
          const quarter = Math.floor(date.getMonth() / 3) + 1;
          return `${date.getFullYear()}-Q${quarter}`; // Group by quarter (yyyy-Qn)
        default:
          return date.toISOString().split('T')[0]; // Default to daily
      }
    };

    // Aggregating the data based on the period
    const groupedData: Record<string, { totalVolume: number; avgPrice: number; count: number }> = {};

    for (const trade of data) {
      const group = groupByDate(trade.timestamp);

      // Initialize the group if it does not exist
      if (!groupedData[group]) {
        groupedData[group] = {
          totalVolume: 0,
          avgPrice: 0,
          count: 0,
        };
      }

      // Update the aggregation for this group
      groupedData[group].totalVolume += trade.tradeSize;
      groupedData[group].avgPrice += trade.price * trade.tradeSize;
      groupedData[group].count += 1;
    }

    // Convert grouped data into the final format (date, total volume, avg price)
    for (const group in groupedData) {
      const groupData = groupedData[group];
      // Calculate the average price based on total volume and count
      const avgPrice = groupData.totalVolume ? groupData.avgPrice / groupData.totalVolume : 0;
      aggregatedData.push({
        date: group,
        totalVolume: groupData.totalVolume,
        avgPrice: avgPrice,
      });
    }

    // Sort the aggregated data by date (ascending order)
    return aggregatedData.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };

  const handleFetchTrades = useCallback(async () => {
    var trades = await fetchTrades(new Date(startDate).toISOString(), minSize)



    // TODO #2 : After fetching trades, add any aggregation logic needed here to support the options below.
    setTrades(trades);
    const aggregated = aggregateData(trades, aggregation);
    setAggregatedData(aggregated);
  }, [startDate, minSize])

  const handleAggregationChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const newAggregation = event.target.value as Aggregation;
    setAggregation(newAggregation);
    const aggregated = aggregateData(trades, newAggregation);
    setAggregatedData(aggregated);
  };

  const handleChartChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setChart(event.target.value as Chart);
  };


  // TODO #3 : If the user changes the aggregation or chart type, you should update the display without making a call to get new data

  return (
    <>
      <div className='main-container'>
        <div className='menu-container'>
          <div className='input-group'>
            <label>Start Date</label>
            <input
              type="date"
              id="start"
              name="trip-start"
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className='input-group'>
            <label>Min Size</label>
            <input
              type="number"
              id="minSize"
              name="trip-start"
              onChange={(e) => setMinSize(Number(e.target.value))}
            />
          </div>
          <div className='input-group'>
            <label>Aggregation</label>
            <select
              name="aggregation"
              id="aggregation"
              value={aggregation}
              onChange={handleAggregationChange}
            >
              <option value="Daily">Daily (1 Day)</option>
              <option value="Weekly">Weekly (7 Days)</option>
              <option value="Monthly">Monthly (30 Days)</option>
              <option value="Quarterly">Quarterly (91 Days)</option>
            </select>
          </div>
          <div className='input-group'>
            <label>Chart</label>
            <select
              name="chart"
              id="chart"
              value={chart}
              onChange={handleChartChange}
            >
              <option value="BarChart">Bar Chart</option>
              <option value="TreeMap">Tree Map</option>
            </select>
          </div>
          <button onClick={handleFetchTrades}>Go</button>
        </div>
        {aggregatedData.length > 0 &&
          <div className='chart-container'>
            {chart === 'BarChart' ? (
              <LineBarChart data={aggregatedData} />
            ) : (
              <TreeMap data={aggregatedData} />
            )}
          </div>
        }
      </div>
    </>
  )
}

export default App

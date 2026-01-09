import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar 
} from 'recharts';
import { Users, ThumbsUp, Wallet, Star, Info } from 'lucide-react';

// --- IMPORT ข้อมูลจากไฟล์ JSON ตรงนี้ ---
import rawData from './data.json'; 

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

// --- COMPONENTS ---
const Card = ({ title, value, icon: Icon, subtitle, color = "blue" }) => (
  <div className={`bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-start space-x-4`}>
    <div className={`p-3 rounded-lg bg-${color}-50 text-${color}-600`}>
      <Icon size={24} />
    </div>
    <div>
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <h3 className="text-2xl font-bold text-slate-800 mt-1">{value}</h3>
      {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
    </div>
  </div>
);

const SectionTitle = ({ title }) => (
  <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
    <span className="w-1 h-6 bg-blue-500 rounded-full mr-2"></span>
    {title}
  </h2>
);

// --- MAIN APP COMPONENT ---
function App() {
  const processedData = useMemo(() => {
    // ฟังก์ชันช่วยดึงค่า โดยค้นหา Key ที่มีคำที่ระบุอยู่ (แก้ปัญหาชื่อ Key ไม่ตรงเป๊ะ)
    const getValue = (row, keyword) => {
      const key = Object.keys(row).find(k => k.includes(keyword));
      return key ? parseInt(row[key]) || 0 : 0;
    };

    // แปลงข้อมูล
    const cleanData = rawData.map(row => ({
      // ใช้การค้นหาคำ (Keyword) แทนการระบุชื่อเต็ม เพื่อป้องกันปัญหาวรรคตอน
      gender: row[Object.keys(row).find(k => k.includes("เพศ"))] || "ไม่ระบุ",
      age: row[Object.keys(row).find(k => k.includes("อายุ"))] || "ไม่ระบุ",
      source: row[Object.keys(row).find(k => k.includes("รู้จักร้าน"))] || "ไม่ระบุ",
      time: row[Object.keys(row).find(k => k.includes("ช่วงเวลา"))] || "ไม่ระบุ",
      factor: row[Object.keys(row).find(k => k.includes("ปัจจัยสำคัญ"))] || "ไม่ระบุ",
      
      // ดึงคะแนน 10 ข้อ
      q1_taste: getValue(row, "[1. รสชาติอาหาร]"),
      q2_quantity: getValue(row, "[2. ปริมาณอาหารต่อกล่อง]"),
      q3_freshness: getValue(row, "[3. ความสดใหม่ของวัตถุดิบ]"),
      q4_packaging_strength: getValue(row, "[4. ความแข็งแรง"),
      q5_packaging_beauty: getValue(row, "[5. ความสวยงาม"),
      q6_utensils: getValue(row, "[6. อุปกรณ์การทาน"),
      q7_convenience: getValue(row, "[7. ความสะดวก"),
      q8_speed: getValue(row, "[8. ความรวดเร็ว"),
      q9_accuracy: getValue(row, "[9. ความถูกต้อง"),
      q10_value: getValue(row, "[10. ความคุ้มค่า"),
    }));

    const countData = (key) => {
        const counts = {};
        cleanData.forEach(row => {
            const value = row[key] || 'ไม่ระบุ';
            counts[value] = (counts[value] || 0) + 1
        });
        return Object.keys(counts).map(k => ({ name: k, value: counts[k] }));
    };

    const genderData = countData('gender');
    const ageData = countData('age');
    const sourceData = countData('source').sort((a,b) => b.value - a.value);
    const timeData = countData('time');
    const factorData = countData('factor').sort((a,b) => b.value - a.value);

    // คำนวณคะแนนเฉลี่ย Satisfaction
    let satisfactionSums = {
      'รสชาติ': 0, 'ปริมาณ': 0, 'ความสดใหม่': 0, 'ความแข็งแรง': 0, 'ความสวยงาม': 0, 
      'อุปกรณ์': 0, 'ความสะดวก': 0, 'ความเร็ว': 0, 'ความถูกต้อง': 0, 'ความคุ้มค่า': 0
    };
    
    cleanData.forEach(row => {
      satisfactionSums['รสชาติ'] += row.q1_taste;
      satisfactionSums['ปริมาณ'] += row.q2_quantity;
      satisfactionSums['ความสดใหม่'] += row.q3_freshness;
      satisfactionSums['ความแข็งแรง'] += row.q4_packaging_strength;
      satisfactionSums['ความสวยงาม'] += row.q5_packaging_beauty;
      satisfactionSums['อุปกรณ์'] += row.q6_utensils;
      satisfactionSums['ความสะดวก'] += row.q7_convenience;
      satisfactionSums['ความเร็ว'] += row.q8_speed;
      satisfactionSums['ความถูกต้อง'] += row.q9_accuracy;
      satisfactionSums['ความคุ้มค่า'] += row.q10_value;
    });

    const total = cleanData.length;
    const satisfactionAvg = Object.keys(satisfactionSums).map(key => ({
      subject: key,
      A: (satisfactionSums[key] / total).toFixed(2),
      fullMark: 5
    }));
    
    const totalScore = Object.values(satisfactionSums).reduce((a, b) => a + b, 0);
    const overallAvg = (totalScore / (total * 10)).toFixed(2);
    const topFactor = factorData.length > 0 ? factorData[0].name : '-';

    return { genderData, ageData, sourceData, timeData, factorData, satisfactionAvg, total, overallAvg, topFactor };
  }, []);

  return (
    <div className="bg-slate-50 min-h-screen p-6 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Dashboard วิเคราะห์พฤติกรรมลูกค้า</h1>
            <p className="text-slate-500 mt-1">ข้อมูลจำลองเพื่อการแสดงผล</p>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card title="ผู้ตอบแบบสอบถาม" value={processedData.total} subtitle="คน" icon={Users} color="blue" />
          <Card title="ความพึงพอใจเฉลี่ย" value={`${processedData.overallAvg} / 5`} subtitle="ภาพรวมทุกด้าน" icon={Star} color="yellow" />
          <Card title="ปัจจัยอันดับ 1" value={processedData.topFactor} subtitle="สิ่งที่ลูกค้าเลือก" icon={ThumbsUp} color="green" />
          <Card title="งบประมาณนิยม" value="31-60 บาท" subtitle="ต่อครั้ง" icon={Wallet} color="orange" />
        </div>

        {/* Row 1: Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <SectionTitle title="สัดส่วนลูกค้าตามเพศ" />
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={processedData.genderData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {processedData.genderData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <RechartsTooltip />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 lg:col-span-2">
            <SectionTitle title="ช่วงอายุของลูกค้า" />
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={processedData.ageData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" />
                  <YAxis type="category" dataKey="name" width={100} tick={{fontSize: 12}} />
                  <RechartsTooltip />
                  <Bar dataKey="value" fill="#8884d8" radius={[0, 4, 4, 0]}>
                    {processedData.ageData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Row 2: Radar & Channels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
           <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <SectionTitle title="ช่องทางที่ลูกค้ารู้จักร้าน" />
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={processedData.sourceData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{fontSize: 10}} interval={0} angle={-15} textAnchor="end" height={60} />
                  <YAxis />
                  <RechartsTooltip />
                  <Bar dataKey="value" fill="#82ca9d" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-4">
                <SectionTitle title="คะแนนความพึงพอใจ 10 ด้าน" />
                <Info size={16} className="text-slate-400"/>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={processedData.satisfactionAvg}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 12 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 5]} />
                  <Radar name="คะแนนเฉลี่ย" dataKey="A" stroke="#2563eb" strokeWidth={2} fill="#3b82f6" fillOpacity={0.4} />
                  <RechartsTooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default App;
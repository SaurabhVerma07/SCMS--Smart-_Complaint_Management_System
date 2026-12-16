const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Department = require('../models/Department');
const Category = require('../models/Category');
const Complaint = require('../models/Complaint');
const Counter = require('../models/Counter');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('Clearing existing collections...');
    await Promise.all([
      Complaint.deleteMany({}),
      Category.deleteMany({}),
      User.deleteMany({}),
      Department.deleteMany({}),
      Counter.deleteMany({}),
    ]);

    // 1. Departments (3)
    const departments = await Department.create([
      {
        name: 'Public Works & Roads',
        description: 'Handles road repairs, potholes, footpaths, and stormwater drainage.',
      },
      {
        name: 'Water Supply & Sanitation',
        description: 'Manages water pipelines, supply pressure, leaks, and sanitation.',
      },
      {
        name: 'Electricity & Streetlights',
        description: 'Maintains street lighting, transformer safety, and public power lines.',
      },
    ]);

    const [roadsDept, waterDept, powerDept] = departments;

    // 2. Categories (5)
    const categories = await Category.create([
      {
        name: 'Road Damage & Potholes',
        description: 'Damaged asphalt, deep potholes, and uneven road surfaces.',
        department: roadsDept._id,
      },
      {
        name: 'Drainage & Flooding',
        description: 'Blocked stormwater drains and street waterlogging.',
        department: roadsDept._id,
      },
      {
        name: 'Pipeline Leakage',
        description: 'Burst water mains, leaking valves, and low water pressure.',
        department: waterDept._id,
      },
      {
        name: 'Waste & Sanitation',
        description: 'Garbage accumulation, overflowing bins, and sanitation requests.',
        department: waterDept._id,
      },
      {
        name: 'Streetlight Outage',
        description: 'Non-functional streetlights, flickering bulbs, and damaged poles.',
        department: powerDept._id,
      },
    ]);

    // 3. Users: 1 Admin, 3 Officers, 5 Citizens
    const admin = await User.create({
      name: 'Rajesh Kulkarni',
      email: 'admin@example.com',
      password: 'password123',
      role: 'admin',
      phone: '9800000001',
    });

    const officers = await User.create([
      {
        name: 'Vikram Mehta',
        email: 'officer1@example.com',
        password: 'password123',
        role: 'officer',
        phone: '9800000101',
        department: roadsDept._id,
      },
      {
        name: 'Sneha Nair',
        email: 'officer2@example.com',
        password: 'password123',
        role: 'officer',
        phone: '9800000102',
        department: waterDept._id,
      },
      {
        name: 'Arjun Verma',
        email: 'officer3@example.com',
        password: 'password123',
        role: 'officer',
        phone: '9800000103',
        department: powerDept._id,
      },
    ]);

    const citizens = await User.create([
      {
        name: 'Ananya Sharma',
        email: 'citizen1@example.com',
        password: 'password123',
        role: 'citizen',
        phone: '9811111101',
      },
      {
        name: 'Rohan Patel',
        email: 'citizen2@example.com',
        password: 'password123',
        role: 'citizen',
        phone: '9811111102',
      },
      {
        name: 'Priya Iyer',
        email: 'citizen3@example.com',
        password: 'password123',
        role: 'citizen',
        phone: '9811111103',
      },
      {
        name: 'Kabir Malhotra',
        email: 'citizen4@example.com',
        password: 'password123',
        role: 'citizen',
        phone: '9811111104',
      },
      {
        name: 'Meera Joshi',
        email: 'citizen5@example.com',
        password: 'password123',
        role: 'citizen',
        phone: '9811111105',
      },
    ]);

    const officerByDept = {
      [roadsDept._id.toString()]: officers[0],
      [waterDept._id.toString()]: officers[1],
      [powerDept._id.toString()]: officers[2],
    };

    // 4. Sample Complaints (20) spanning the last 6 months
    const sampleSpecs = [
      {
        title: 'Large pothole on MG Road intersection',
        description: 'Deep pothole near the traffic signal causing traffic slowdown and hazard for two-wheelers.',
        category: categories[0],
        priority: 'high',
        location: 'MG Road & 4th Cross',
        citizen: citizens[0],
        status: 'Resolved',
        daysOld: 145,
        resolveDays: 4,
      },
      {
        title: 'Blocked stormwater drain near Market Square',
        description: 'Water accumulates across both lanes after light rain due to clogged grates.',
        category: categories[1],
        priority: 'high',
        location: 'Market Square East',
        citizen: citizens[1],
        status: 'Closed',
        daysOld: 130,
        resolveDays: 5,
      },
      {
        title: 'Underground water pipe leakage',
        description: 'Continuous clean water seepage flooding the sidewalk near Block B.',
        category: categories[2],
        priority: 'high',
        location: 'Sector 7, Block B',
        citizen: citizens[2],
        status: 'Resolved',
        daysOld: 118,
        resolveDays: 2,
      },
      {
        title: 'Overflowing community waste bin',
        description: 'Garbage bin has not been cleared for three days and attracts stray animals.',
        category: categories[3],
        priority: 'medium',
        location: 'Green Park Lane',
        citizen: citizens[3],
        status: 'Closed',
        daysOld: 105,
        resolveDays: 3,
      },
      {
        title: 'Three streetlights out on Ring Road',
        description: 'Stretch between bus stop 4 and 5 is completely dark at night.',
        category: categories[4],
        priority: 'high',
        location: 'Outer Ring Road, Bus Stop 4',
        citizen: citizens[4],
        status: 'Resolved',
        daysOld: 92,
        resolveDays: 3,
      },
      {
        title: 'Cracked footpath tiles outside primary school',
        description: 'Broken slabs pose tripping risk for students during morning hours.',
        category: categories[0],
        priority: 'medium',
        location: 'Vidya Nagar School Gate',
        citizen: citizens[0],
        status: 'Resolved',
        daysOld: 80,
        resolveDays: 6,
      },
      {
        title: 'Low water pressure in morning supply',
        description: 'Upper floors receive virtually no water pressure between 6 AM and 9 AM.',
        category: categories[2],
        priority: 'medium',
        location: 'Rosewood Apartments, Ward 5',
        citizen: citizens[1],
        status: 'Rejected',
        daysOld: 72,
        resolveDays: 2,
        rejectRemark: 'Inspection confirmed internal society booster pump fault; advised HOA maintenance.',
      },
      {
        title: 'Flickering LED streetlight near hospital',
        description: 'Pole #28 light blinks continuously all night.',
        category: categories[4],
        priority: 'low',
        location: 'Civil Hospital Approach Road',
        citizen: citizens[2],
        status: 'Resolved',
        daysOld: 63,
        resolveDays: 2,
      },
      {
        title: 'Manhole cover missing on service lane',
        description: 'Open drain on pedestrian side needs urgent replacement cover.',
        category: categories[1],
        priority: 'high',
        location: 'Industrial Estate Phase 2',
        citizen: citizens[3],
        status: 'Resolved',
        daysOld: 54,
        resolveDays: 1,
      },
      {
        title: 'Sanitation sweep missed in Colony D',
        description: 'Regular morning street sweeping skipped this week.',
        category: categories[3],
        priority: 'low',
        location: 'Colony D, Street 3',
        citizen: citizens[4],
        status: 'Closed',
        daysOld: 45,
        resolveDays: 2,
      },
      {
        title: 'Water main valve leaking near junction',
        description: 'Gasket leak at main valve chamber wasting water continuously.',
        category: categories[2],
        priority: 'high',
        location: 'Station Road Junction',
        citizen: citizens[0],
        status: 'In Progress',
        daysOld: 34,
      },
      {
        title: 'Damaged speed breaker on College Avenue',
        description: 'Broken asphalt chunks around speed breaker creating skid hazard.',
        category: categories[0],
        priority: 'medium',
        location: 'College Avenue, Gate 2',
        citizen: citizens[1],
        status: 'In Progress',
        daysOld: 28,
      },
      {
        title: 'Leaning streetlight pole after storm',
        description: 'Pole #112 tilted approximately 15 degrees near corner shop.',
        category: categories[4],
        priority: 'high',
        location: 'Lakeview Circle',
        citizen: citizens[2],
        status: 'In Progress',
        daysOld: 21,
      },
      {
        title: 'Drainage silt buildup near bridge underpass',
        description: 'Silted side drain needs desilting before monsoon.',
        category: categories[1],
        priority: 'medium',
        location: 'Railway Underpass North',
        citizen: citizens[3],
        status: 'Assigned',
        daysOld: 16,
      },
      {
        title: 'Irregular waste collection at Sector 11',
        description: 'Door-to-door collection van arriving past 2 PM instead of morning slot.',
        category: categories[3],
        priority: 'low',
        location: 'Sector 11, Row Houses',
        citizen: citizens[4],
        status: 'Assigned',
        daysOld: 12,
      },
      {
        title: 'Sparking junction box on streetlight pole',
        description: 'Visible sparks during humid evenings on pole #44.',
        category: categories[4],
        priority: 'high',
        location: 'Nehru Chowk',
        citizen: citizens[0],
        status: 'Assigned',
        daysOld: 9,
      },
      {
        title: 'Road cave-in near metro pillar 18',
        description: 'Small depression forming near curb beside pillar 18.',
        category: categories[0],
        priority: 'high',
        location: 'Metro Pillar 18, Central Blvd',
        citizen: citizens[1],
        status: 'Pending',
        daysOld: 6,
      },
      {
        title: 'Contaminated muddy water in morning supply',
        description: 'Tap water appeared turbid for 20 minutes after supply resumed.',
        category: categories[2],
        priority: 'high',
        location: 'Shanti Vihar, Lane 6',
        citizen: citizens[2],
        status: 'Pending',
        daysOld: 4,
      },
      {
        title: 'Streetlights stay on during daytime',
        description: 'Timer relay appears stuck on entire Park Street row.',
        category: categories[4],
        priority: 'low',
        location: 'Park Street',
        citizen: citizens[3],
        status: 'Pending',
        daysOld: 2,
      },
      {
        title: 'Stagnant water near bus depot exit',
        description: 'Blocked side culvert leaving standing water at exit ramp.',
        category: categories[1],
        priority: 'medium',
        location: 'Central Bus Depot',
        citizen: citizens[4],
        status: 'Pending',
        daysOld: 1,
      },
    ];

    const year = new Date().getFullYear();

    for (let i = 0; i < sampleSpecs.length; i += 1) {
      const spec = sampleSpecs[i];
      const deptId = spec.category.department;
      const officer = officerByDept[deptId.toString()];
      const createdAt = daysAgo(spec.daysOld);
      const timeline = [
        {
          status: 'Pending',
          remark: 'Complaint submitted by citizen.',
          updatedBy: spec.citizen._id,
          timestamp: createdAt,
        },
      ];

      let assignedTo = null;
      let updatedAt = createdAt;

      if (spec.status !== 'Pending') {
        assignedTo = officer._id;
        const assignedAt = new Date(createdAt.getTime() + 4 * 60 * 60 * 1000);
        timeline.push({
          status: 'Assigned',
          remark: `Assigned to ${officer.name} for department inspection.`,
          updatedBy: admin._id,
          timestamp: assignedAt,
        });
        updatedAt = assignedAt;
      }

      if (['In Progress', 'Resolved', 'Closed'].includes(spec.status)) {
        const progressAt = new Date(createdAt.getTime() + 18 * 60 * 60 * 1000);
        timeline.push({
          status: 'In Progress',
          remark: 'Field team inspected the site and initiated corrective work.',
          updatedBy: officer._id,
          timestamp: progressAt,
        });
        updatedAt = progressAt;
      }

      if (spec.status === 'Rejected') {
        const rejectedAt = new Date(
          createdAt.getTime() + (spec.resolveDays || 2) * 24 * 60 * 60 * 1000
        );
        timeline.push({
          status: 'Rejected',
          remark: spec.rejectRemark || 'Complaint could not be verified under municipal scope.',
          updatedBy: officer._id,
          timestamp: rejectedAt,
        });
        updatedAt = rejectedAt;
      }

      if (['Resolved', 'Closed'].includes(spec.status)) {
        const resolvedAt = new Date(
          createdAt.getTime() + (spec.resolveDays || 3) * 24 * 60 * 60 * 1000
        );
        timeline.push({
          status: 'Resolved',
          remark: 'Issue fixed and verified on site by department crew.',
          updatedBy: officer._id,
          timestamp: resolvedAt,
        });
        updatedAt = resolvedAt;
      }

      if (spec.status === 'Closed') {
        const closedAt = new Date(updatedAt.getTime() + 24 * 60 * 60 * 1000);
        timeline.push({
          status: 'Closed',
          remark: 'Case closed after final verification.',
          updatedBy: officer._id,
          timestamp: closedAt,
        });
        updatedAt = closedAt;
      }

      const complaintId = `CMP-${year}-${String(i + 1).padStart(4, '0')}`;

      await Complaint.create({
        complaintId,
        title: spec.title,
        description: spec.description,
        category: spec.category._id,
        department: deptId,
        priority: spec.priority,
        location: spec.location,
        attachments: [],
        status: spec.status,
        citizen: spec.citizen._id,
        assignedTo,
        timeline,
        createdAt,
        updatedAt,
      });
    }

    // Sync complaint ID counter so new complaints start at 0021
    await Counter.findOneAndUpdate(
      { _id: `complaint_${year}` },
      { seq: sampleSpecs.length },
      { upsert: true, new: true }
    );

    console.log('Seed completed successfully:');
    console.log('  - 1 Admin (admin@example.com / password123)');
    console.log('  - 3 Departments');
    console.log('  - 5 Categories');
    console.log('  - 3 Officers (officer1..3@example.com / password123)');
    console.log('  - 5 Citizens (citizen1..5@example.com / password123)');
    console.log('  - 20 Sample Complaints with timelines');
  } catch (error) {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedDatabase();

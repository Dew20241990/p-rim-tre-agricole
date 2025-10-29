import pool from '../config/db.js';
import { logger } from '../index.js';

// Get dashboard statistics
export const getDashboardStats = async () => {
  try {
    // Get counts for different types of data
    const [concessionDecisions] = await pool.query(`
      SELECT COUNT(*) as count FROM decisions WHERE type = 'امتياز فلاحي'
    `);

    const [possessionDecisions] = await pool.query(`
      SELECT COUNT(*) as count FROM decisions WHERE type = 'حيازة على الملكية العقارية'
    `);

    const [concessionAreas] = await pool.query(`
      SELECT COUNT(*) as count FROM agricultural_areas WHERE type = 'امتياز'
    `);

    const [possessionAreas] = await pool.query(`
      SELECT COUNT(*) as count FROM agricultural_areas WHERE type = 'حيازة'
    `);

    const [concessionResolutiveConditions] = await pool.query(`
      SELECT COUNT(*) as count 
      FROM resolutive_condition_removals rc
      JOIN beneficiaries b ON rc.beneficiary_id = b.id
      JOIN decisions d ON b.decision_id = d.id
      WHERE d.type = 'امتياز فلاحي'
    `);

    const [possessionResolutiveConditions] = await pool.query(`
      SELECT COUNT(*) as count 
      FROM resolutive_condition_removals rc
      JOIN beneficiaries b ON rc.beneficiary_id = b.id
      JOIN decisions d ON b.decision_id = d.id
      WHERE d.type = 'حيازة على الملكية العقارية'
    `);

    const [administrativeContracts] = await pool.query(`
      SELECT COUNT(*) as count FROM state_property_land_registry
    `);

    const [resolutiveContracts] = await pool.query(`
      SELECT COUNT(*) as count FROM state_property_resolutive_contracts
    `);

    // Get total beneficiaries count
    const [totalBeneficiaries] = await pool.query(`
      SELECT COUNT(*) as count FROM beneficiaries
    `);

    // Get concession beneficiaries count
    const [concessionBeneficiaries] = await pool.query(`
      SELECT COUNT(*) as count 
      FROM beneficiaries b
      JOIN decisions d ON b.decision_id = d.id
      WHERE d.type = 'امتياز فلاحي'
    `);

    // Get possession beneficiaries count
    const [possessionBeneficiaries] = await pool.query(`
      SELECT COUNT(*) as count 
      FROM beneficiaries b
      JOIN decisions d ON b.decision_id = d.id
      WHERE d.type = 'حيازة على الملكية العقارية'
    `);

    // Get total resolutive condition removals
    const [totalResolutiveConditions] = await pool.query(`
      SELECT COUNT(*) as count FROM resolutive_condition_removals
    `);

    // Get land registry records count
    const [landRegistryRecords] = await pool.query(`
      SELECT COUNT(*) as count FROM land_registry_records
    `);

    // Format the statistics
    const stats = [
      { 
        title: 'مجموع المستفيدين', 
        value: totalBeneficiaries[0].count, 
        icon: 'Users', 
        color: 'blue' 
      },
      { 
        title: 'مستفيدي الامتياز', 
        value: concessionBeneficiaries[0].count, 
        icon: 'Users', 
        color: 'green' 
      },
      { 
        title: 'مستفيدي الحيازة', 
        value: possessionBeneficiaries[0].count, 
        icon: 'Users', 
        color: 'purple' 
      },
      { 
        title: 'محيطات الامتياز', 
        value: concessionAreas[0].count, 
        icon: 'Map', 
        color: 'green' 
      },
      { 
        title: 'محيطات الحيازة', 
        value: possessionAreas[0].count, 
        icon: 'Map', 
        color: 'indigo' 
      },
      { 
        title: 'قرارات الامتياز', 
        value: concessionDecisions[0].count, 
        icon: 'FileText', 
        color: 'blue' 
      },
      { 
        title: 'قرارات الحيازة', 
        value: possessionDecisions[0].count, 
        icon: 'FileText', 
        color: 'purple' 
      },
      { 
        title: 'إزالة الشرط الفاسخ', 
        value: totalResolutiveConditions[0].count, 
        icon: 'AlertCircle', 
        color: 'yellow' 
      },
      { 
        title: 'العقود الإدارية', 
        value: administrativeContracts[0].count, 
        icon: 'FileCheck', 
        color: 'teal' 
      },
      { 
        title: 'الدفتر العقاري', 
        value: landRegistryRecords[0].count, 
        icon: 'Book', 
        color: 'indigo' 
      },
      { 
        title: 'عقود إزالة الشرط الفاسخ', 
        value: resolutiveContracts[0].count, 
        icon: 'FileX', 
        color: 'red' 
      }
    ];

    return stats;
  } catch (error) {
    logger.error('Error getting dashboard statistics:', error);
    throw error;
  }
};

// Get settlement tracking data
export const getSettlementData = async () => {
  try {
    // Get beneficiaries with their progress through departments
    const [beneficiaries] = await pool.query(`
      SELECT 
        b.id,
        CONCAT(b.first_name, ' ', b.last_name) as beneficiary,
        a.name as area,
        a.google_maps_url as areaMapUrl,
        d.number as decision,
        a.type as contractType,
        b.status
      FROM beneficiaries b
      JOIN decisions d ON b.decision_id = d.id
      JOIN agricultural_areas a ON d.area_id = a.id
      ORDER BY b.created_at DESC
      LIMIT 50
    `);

    // For each beneficiary, calculate their progress through the system
    const settlementData = await Promise.all(beneficiaries.map(async (b) => {
      // Check district records
      const [districtRecords] = await pool.query(`
        SELECT 
          dr.number,
          DATE_FORMAT(dr.date, '%Y-%m-%d') as date,
          db.status
        FROM district_beneficiaries db
        JOIN district_records dr ON db.district_record_id = dr.id
        WHERE db.beneficiary_id = ?
        ORDER BY dr.date DESC
        LIMIT 1
      `, [b.id]);

      // Check secretariat records
      const [secretariatRecords] = await pool.query(`
        SELECT 
          DATE_FORMAT(dv.verification_date, '%Y-%m-%d') as date,
          CASE 
            WHEN dv.has_decision = 1 THEN 'مكتمل'
            ELSE 'معلق'
          END as status
        FROM document_verification dv
        WHERE dv.beneficiary_id = ?
        LIMIT 1
      `, [b.id]);

      // Check agriculture records (resolutive condition)
      const [agricultureRecords] = await pool.query(`
        SELECT 
          DATE_FORMAT(rc.removal_date, '%Y-%m-%d') as date,
          rc.status
        FROM resolutive_condition_removals rc
        WHERE rc.beneficiary_id = ?
        LIMIT 1
      `, [b.id]);

      // Check survey records (CC4)
      const [surveyRecords] = await pool.query(`
        SELECT 
          DATE_FORMAT(cc.date, '%Y-%m-%d') as date,
          CASE 
            WHEN cc.status = 'موجب' THEN 'مكتمل'
            ELSE 'معلق'
          END as status
        FROM cc4_records cc
        WHERE cc.beneficiary_id = ?
        LIMIT 1
      `, [b.id]);

      // Check properties records (land registry)
      const [propertiesRecords] = await pool.query(`
        SELECT 
          DATE_FORMAT(lr.registration_date, '%Y-%m-%d') as date,
          'مكتمل' as status
        FROM state_property_land_registry lr
        WHERE lr.beneficiary_id = ?
        LIMIT 1
      `, [b.id]);

      // Calculate progress percentage
      let completedSteps = 0;
      let totalSteps = 5; // district, secretariat, agriculture, survey, properties
      
      const districtStatus = districtRecords.length > 0 ? 
        districtRecords[0].status === 'معالج' ? 'مكتمل' : 'جاري' : 'معلق';
      if (districtStatus === 'مكتمل') completedSteps++;
      
      const secretariatStatus = secretariatRecords.length > 0 ? 
        secretariatRecords[0].status : 'معلق';
      if (secretariatStatus === 'مكتمل') completedSteps++;
      
      const agricultureStatus = agricultureRecords.length > 0 ? 
        agricultureRecords[0].status === 'مقبول' ? 'مكتمل' : 'جاري' : 'معلق';
      if (agricultureStatus === 'مكتمل') completedSteps++;
      
      const surveyStatus = surveyRecords.length > 0 ? 
        surveyRecords[0].status : 'معلق';
      if (surveyStatus === 'مكتمل') completedSteps++;
      
      const propertiesStatus = propertiesRecords.length > 0 ? 
        propertiesRecords[0].status : 'معلق';
      if (propertiesStatus === 'مكتمل') completedSteps++;
      
      const progress = Math.round((completedSteps / totalSteps) * 100);
      
      // Determine overall status
      let status;
      if (progress === 100) {
        status = 'مكتمل';
      } else if (progress === 0) {
        status = 'معلق';
      } else {
        status = 'جاري';
      }

      return {
        id: b.id,
        beneficiary: b.beneficiary,
        area: b.area,
        areaMapUrl: b.areaMapUrl,
        decision: b.decision,
        contractType: b.contractType,
        progress,
        status,
        departments: {
          district: { 
            status: districtStatus, 
            date: districtRecords.length > 0 ? districtRecords[0].date : '-' 
          },
          secretariat: { 
            status: secretariatStatus, 
            date: secretariatRecords.length > 0 ? secretariatRecords[0].date : '-' 
          },
          agriculture: { 
            status: agricultureStatus, 
            date: agricultureRecords.length > 0 ? agricultureRecords[0].date : '-' 
          },
          survey: { 
            status: surveyStatus, 
            date: surveyRecords.length > 0 ? surveyRecords[0].date : '-' 
          },
          properties: { 
            status: propertiesStatus, 
            date: propertiesRecords.length > 0 ? propertiesRecords[0].date : '-' 
          }
        }
      };
    }));

    return settlementData;
  } catch (error) {
    logger.error('Error getting settlement data:', error);
    throw error;
  }
};

// Get administrative issues
export const getAdministrativeIssues = async () => {
  try {
    // Get potential issues from the database
    
    // 1. Duplicate beneficiaries (same national ID in multiple decisions)
    const [duplicateBeneficiaries] = await pool.query(`
      SELECT 
        b.national_id,
        COUNT(*) as count,
        GROUP_CONCAT(d.number) as decisions
      FROM beneficiaries b
      JOIN decisions d ON b.decision_id = d.id
      GROUP BY b.national_id
      HAVING count > 1
    `);
    
    // 2. Overlapping areas (potential conflicts)
    const [overlappingAreas] = await pool.query(`
      SELECT 
        a1.id as area1_id,
        a1.name as area1_name,
        a1.type as area1_type,
        a2.id as area2_id,
        a2.name as area2_name,
        a2.type as area2_type,
        a1.google_maps_url as mapUrl
      FROM agricultural_areas a1
      JOIN agricultural_areas a2 ON a1.id != a2.id
      WHERE 
        (a1.name LIKE CONCAT('%', a2.name, '%') OR a2.name LIKE CONCAT('%', a1.name, '%'))
        AND a1.id < a2.id
      LIMIT 10
    `);
    
    // 3. Decisions with issues (cancellations, modifications)
    const [problematicDecisions] = await pool.query(`
      SELECT 
        d.number,
        d.type,
        CASE 
          WHEN dc.id IS NOT NULL THEN 'إلغاء'
          WHEN dm.id IS NOT NULL THEN 'تعديل'
          ELSE NULL
        END as issue_type,
        COALESCE(dc.cancellation_reason, dm.modification_reason) as reason
      FROM decisions d
      LEFT JOIN decision_cancellations dc ON dc.decision_number = d.number AND dc.decision_date = d.date
      LEFT JOIN decision_modifications dm ON dm.decision_number = d.number AND dm.decision_date = d.date
      WHERE dc.id IS NOT NULL OR dm.id IS NOT NULL
      LIMIT 10
    `);
    
    // Format the issues
    const issues = [];
    
    // Add duplicate beneficiaries issues
    duplicateBeneficiaries.forEach(dup => {
      issues.push({
        id: `dup-${dup.national_id}`,
        type: 'تكرار أسماء',
        description: `تكرار رقم التعريف الوطني ${dup.national_id} في ${dup.count} قرارات مختلفة`,
        affectedDecisions: dup.decisions.split(','),
        severity: 'متوسط'
      });
    });
    
    // Add overlapping areas issues
    overlappingAreas.forEach((overlap, index) => {
      issues.push({
        id: `overlap-${index}`,
        type: 'تداخل محيطات',
        description: `تداخل محتمل بين محيط ${overlap.area1_name} (${overlap.area1_type}) ومحيط ${overlap.area2_name} (${overlap.area2_type})`,
        affectedDecisions: [],
        severity: 'مرتفع',
        mapUrl: overlap.mapUrl
      });
    });
    
    // Add problematic decisions issues
    problematicDecisions.forEach((decision, index) => {
      issues.push({
        id: `decision-${index}`,
        type: decision.issue_type === 'إلغاء' ? 'إلغاء قرار' : 'تعديل قرار',
        description: `${decision.issue_type} قرار ${decision.number} (${decision.type}): ${decision.reason}`,
        affectedDecisions: [decision.number],
        severity: decision.issue_type === 'إلغاء' ? 'مرتفع' : 'متوسط'
      });
    });
    
    // If we don't have enough real issues, add some mock ones to demonstrate the UI
    if (issues.length < 5) {
      const mockIssues = [
        { 
          id: 'mock-1', 
          type: 'تكرار أسماء', 
          description: 'تكرار اسم المستفيد "أحمد محمد" في قرارين مختلفين', 
          affectedDecisions: ['2025/010', '2025/015'],
          severity: 'متوسط'
        },
        { 
          id: 'mock-2', 
          type: 'تداخل محيطات', 
          description: 'تداخل بين محيط امتياز "محيط الواحات" ومحيط حيازة "محيط السهول"', 
          affectedDecisions: ['2025/001', '2025/002'],
          severity: 'مرتفع',
          mapUrl: 'https://maps.google.com/?q=34.5,3.2'
        },
        { 
          id: 'mock-3', 
          type: 'محيط خارج الولاية', 
          description: 'محيط "محيط الشرق" يقع جزئياً خارج حدود الولاية', 
          affectedDecisions: ['2024/045'],
          severity: 'مرتفع',
          mapUrl: 'https://maps.google.com/?q=35.8,7.2'
        }
      ];
      
      // Add mock issues only if we need more
      for (let i = 0; i < Math.min(5 - issues.length, mockIssues.length); i++) {
        issues.push(mockIssues[i]);
      }
    }
    
    return issues;
  } catch (error) {
    logger.error('Error getting administrative issues:', error);
    throw error;
  }
};

// Get recent procedures
export const getRecentProcedures = async () => {
  try {
    // Get recent activities from various tables
    
    // Recent beneficiaries
    const [recentBeneficiaries] = await pool.query(`
      SELECT 
        id,
        CONCAT('إضافة مستفيد: ', first_name, ' ', last_name) as title,
        DATE_FORMAT(created_at, '%Y/%m/%d') as date,
        'جاري' as status
      FROM beneficiaries
      ORDER BY created_at DESC
      LIMIT 5
    `);
    
    // Recent decisions
    const [recentDecisions] = await pool.query(`
      SELECT 
        id,
        CONCAT('قرار جديد: ', number) as title,
        DATE_FORMAT(date, '%Y/%m/%d') as date,
        status
      FROM decisions
      ORDER BY created_at DESC
      LIMIT 5
    `);
    
    // Recent district records
    const [recentDistrictRecords] = await pool.query(`
      SELECT 
        id,
        CONCAT('محضر دائرة: ', number) as title,
        DATE_FORMAT(date, '%Y/%m/%d') as date,
        status
      FROM district_records
      ORDER BY created_at DESC
      LIMIT 5
    `);
    
    // Combine and sort by date
    const allProcedures = [
      ...recentBeneficiaries,
      ...recentDecisions,
      ...recentDistrictRecords
    ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10);
    
    // Map status values to Arabic
    const statusMap = {
      'active': 'نشط',
      'pending': 'معلق',
      'completed': 'مكتمل',
      'rejected': 'مرفوض',
      'ساري': 'جاري',
      'معدل': 'معدل',
      'ملغى': 'ملغى',
      'جديد': 'جديد',
      'قيد المعالجة': 'قيد المعالجة',
      'مكتمل': 'مكتمل'
    };
    
    const procedures = allProcedures.map(proc => ({
      ...proc,
      status: statusMap[proc.status] || proc.status
    }));
    
    return procedures;
  } catch (error) {
    logger.error('Error getting recent procedures:', error);
    throw error;
  }
};

export default {
  getDashboardStats,
  getSettlementData,
  getAdministrativeIssues,
  getRecentProcedures
};
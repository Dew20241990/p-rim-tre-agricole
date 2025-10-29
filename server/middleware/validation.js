import Joi from 'joi';

// Area validation
export const areaSchema = Joi.object({
  name: Joi.string().required(),
  size: Joi.number().positive().required(),
  date: Joi.date().required(),
  googleMapsUrl: Joi.string().uri().allow('', null),
  type: Joi.string().valid('امتياز', 'حيازة').required(),
  description: Joi.string().allow('', null),
  totalPlots: Joi.number().integer().min(0).allow(null),
  status: Joi.string().valid('متاح', 'مكتمل', 'معلق').allow(null)
});

export const validateArea = (req, res, next) => {
  // For multipart/form-data, we need to validate the fields separately
  const areaData = {
    name: req.body.name,
    size: req.body.size ? parseFloat(req.body.size) : undefined,
    date: req.body.date,
    googleMapsUrl: req.body.googleMapsUrl,
    type: req.body.type,
    description: req.body.description,
    totalPlots: req.body.totalPlots ? parseInt(req.body.totalPlots) : undefined,
    status: req.body.status
  };

  const { error } = areaSchema.validate(areaData);
  if (error) {
    return res.status(400).json({
      success: false,
      message: error.details[0].message
    });
  }
  next();
};

// Decision validation
export const decisionSchema = Joi.object({
  number: Joi.string().required(),
  date: Joi.date().required(),
  type: Joi.string().valid('امتياز فلاحي', 'حيازة على الملكية العقارية').required(),
  subject: Joi.string().required(),
  areaId: Joi.string().required(),
  status: Joi.string().valid('ساري', 'معدل', 'ملغى').default('ساري'),
  notes: Joi.string().allow('', null)
});

export const validateDecision = (req, res, next) => {
  const { error } = decisionSchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: error.details[0].message
    });
  }
  next();
};

// Decision modification validation
export const decisionModificationSchema = Joi.object({
  beneficiaryId: Joi.string().required(),
  decisionNumber: Joi.string().required(),
  decisionDate: Joi.date().required(),
  meetingRecordNumber: Joi.string().required(),
  meetingRecordDate: Joi.date().required(),
  modificationReason: Joi.string().required(),
  status: Joi.string().valid('معلق', 'مقبول', 'مرفوض').default('معلق'),
  notes: Joi.string().allow('', null)
});

export const validateDecisionModification = (req, res, next) => {
  const { error } = decisionModificationSchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: error.details[0].message
    });
  }
  next();
};

// Decision cancellation validation
export const decisionCancellationSchema = Joi.object({
  beneficiaryId: Joi.string().required(),
  decisionNumber: Joi.string().required(),
  decisionDate: Joi.date().required(),
  meetingRecordNumber: Joi.string().required(),
  meetingRecordDate: Joi.date().required(),
  cancellationReason: Joi.string().required(),
  status: Joi.string().valid('معلق', 'مقبول', 'مرفوض').default('معلق'),
  notes: Joi.string().allow('', null)
});

export const validateDecisionCancellation = (req, res, next) => {
  const { error } = decisionCancellationSchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: error.details[0].message
    });
  }
  next();
};

// District record validation
export const districtRecordSchema = Joi.object({
  number: Joi.string().required(),
  date: Joi.date().required(),
  subject: Joi.string().required(),
  status: Joi.string().valid('جديد', 'قيد المعالجة', 'مكتمل').default('جديد'),
  notes: Joi.string().allow('', null),
  beneficiaries: Joi.array().items(Joi.object({
    id: Joi.string().allow(null),
    nationalId: Joi.string().required(),
    firstName: Joi.string().required(),
    lastName: Joi.string().required(),
    birthDate: Joi.date().required(),
    birthPlace: Joi.string().required(),
    residencePlace: Joi.string().required(),
    fatherName: Joi.string().required(),
    motherName: Joi.string().required(),
    motherLastName: Joi.string().required(),
    maritalStatus: Joi.string().valid('متزوج', 'عازب').default('عازب'),
    status: Joi.string().valid('معالج', 'قيد المعالجة', 'مرفوض').default('قيد المعالجة'),
    notes: Joi.string().allow('', null),
    spouse: Joi.object({
      nationalId: Joi.string().required(),
      firstName: Joi.string().required(),
      lastName: Joi.string().required(),
      birthDate: Joi.date().required(),
      birthPlace: Joi.string().required(),
      residencePlace: Joi.string().required(),
      fatherName: Joi.string().required(),
      motherName: Joi.string().required(),
      motherLastName: Joi.string().required()
    }).when('maritalStatus', {
      is: 'متزوج',
      then: Joi.required(),
      otherwise: Joi.optional()
    })
  })).optional()
});

export const validateDistrictRecord = (req, res, next) => {
  // For multipart/form-data, parse the beneficiaries JSON string
  if (req.body.beneficiaries && typeof req.body.beneficiaries === 'string') {
    try {
      req.body.beneficiaries = JSON.parse(req.body.beneficiaries);
    } catch (e) {
      return res.status(400).json({
        success: false,
        message: 'Invalid beneficiaries data format'
      });
    }
  }

  const { error } = districtRecordSchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: error.details[0].message
    });
  }
  next();
};

// Beneficiary validation
export const beneficiarySchema = Joi.object({
  nationalId: Joi.string().required(),
  firstName: Joi.string().required(),
  lastName: Joi.string().required(),
  birthDate: Joi.date().required(),
  birthPlace: Joi.string().required(),
  residencePlace: Joi.string().required(),
  fatherName: Joi.string().required(),
  motherName: Joi.string().required(),
  motherLastName: Joi.string().required(),
  maritalStatus: Joi.string().valid('متزوج', 'عازب').required(),
  phone: Joi.string().allow('', null),
  email: Joi.string().email().allow('', null),
  occupation: Joi.string().allow('', null),
  educationLevel: Joi.string().allow('', null),
  decisionNumber: Joi.string().required(),
  decisionDate: Joi.date().required(),
  decisionType: Joi.string().valid('امتياز فلاحي', 'حيازة على الملكية العقارية').required(),
  decisionSubject: Joi.string().allow('', null),
  areaName: Joi.string().required(),
  areaSize: Joi.number().positive().required(),
  plotNumber: Joi.string().required(),
  plotArea: Joi.number().positive().required(),
  status: Joi.string().valid('نشط', 'معلق', 'ملغى').default('نشط'),
  meetingRecordNumber: Joi.string().allow('', null),
  meetingRecordDate: Joi.date().allow(null),
  googleMapsUrl: Joi.string().uri().allow('', null),
  spouse: Joi.alternatives().try(
    Joi.object({
      nationalId: Joi.string().required(),
      firstName: Joi.string().required(),
      lastName: Joi.string().required(),
      birthDate: Joi.date().required(),
      birthPlace: Joi.string().required(),
      residencePlace: Joi.string().required(),
      fatherName: Joi.string().required(),
      motherName: Joi.string().required(),
      motherLastName: Joi.string().required()
    }),
    Joi.string()
  ).when('maritalStatus', {
    is: 'متزوج',
    then: Joi.required(),
    otherwise: Joi.forbidden()
  })
});

export const validateBeneficiary = (req, res, next) => {
  // For multipart/form-data, parse the spouse JSON string if it exists
  if (req.body.spouse && typeof req.body.spouse === 'string') {
    try {
      req.body.spouse = JSON.parse(req.body.spouse);
    } catch (e) {
      return res.status(400).json({
        success: false,
        message: 'Invalid spouse data format'
      });
    }
  }

  const { error } = beneficiarySchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: error.details[0].message
    });
  }
  next();
};

// Document verification validation
export const documentVerificationSchema = Joi.object({
  beneficiaryId: Joi.string().required(),
  decisionSubject: Joi.string().required(),
  verificationDate: Joi.date().required(),
  documents: Joi.object({
    decision: Joi.boolean().required(),
    resolutiveDecision: Joi.boolean().required(),
    administrativeContract: Joi.boolean().required(),
    landRegistry: Joi.boolean().required(),
    resolutiveContract: Joi.boolean().required()
  }).required(),
  notes: Joi.string().allow('', null)
});

export const validateDocumentVerification = (req, res, next) => {
  const { error } = documentVerificationSchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: error.details[0].message
    });
  }
  next();
};

// CC4 validation
export const cc4Schema = Joi.object({
  beneficiaryId: Joi.string().required(),
  status: Joi.string().valid('موجب', 'سالب').required(),
  number: Joi.when('status', {
    is: 'موجب',
    then: Joi.string().required(),
    otherwise: Joi.string().allow('', null)
  }),
  date: Joi.when('status', {
    is: 'موجب',
    then: Joi.date().required(),
    otherwise: Joi.date().allow(null)
  }),
  notes: Joi.string().allow('', null)
});

export const validateCC4 = (req, res, next) => {
  const { error } = cc4Schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: error.details[0].message
    });
  }
  next();
};

// Land Registry validation
export const landRegistrySchema = Joi.object({
  beneficiaryId: Joi.string().required(),
  contractNumber: Joi.string().required(),
  contractDate: Joi.date().required(),
  registrationDate: Joi.date().required(),
  volumeNumber: Joi.string().required(),
  notes: Joi.string().allow('', null)
});

export const validateLandRegistry = (req, res, next) => {
  const { error } = landRegistrySchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: error.details[0].message
    });
  }
  next();
};

// Resolutive Contract validation
export const resolutiveContractSchema = Joi.object({
  beneficiaryId: Joi.string().required(),
  contractNumber: Joi.string().required(),
  contractDate: Joi.date().required(),
  status: Joi.string().valid('مشهر', 'غير مشهر', 'قيد الاشهار').required(),
  registrationDate: Joi.when('status', {
    is: 'مشهر',
    then: Joi.date().required(),
    otherwise: Joi.date().allow(null)
  }),
  volume: Joi.when('status', {
    is: 'مشهر',
    then: Joi.string().required(),
    otherwise: Joi.string().allow('', null)
  }),
  notes: Joi.string().allow('', null)
});

export const validateResolutiveContract = (req, res, next) => {
  const { error } = resolutiveContractSchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: error.details[0].message
    });
  }
  next();
};
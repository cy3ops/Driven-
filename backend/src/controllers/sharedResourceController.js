const SharedResource = require('../models/SharedResource');
const File = require('../models/File');
const User = require('../models/User');
const { canUploadFile, updateUserStorageUsed } = require('../utils/storageHelper');
const { deleteFile, generateFileName, getFileCategory } = require('../utils/fileHelper');
const path = require('path');
const fs = require('fs');

exports.uploadResource = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file provided' });
    }

    const { title, description, courseCode, category, faculty, programme } = req.body;

    if (!title || !courseCode) {
      return res.status(400).json({ message: 'Course code and title are required' });
    }

    const resource = new SharedResource({
      lecturer: req.user.id,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      fileSize: req.file.size,
      fileType: path.extname(req.file.originalname),
      mimeType: req.file.mimetype,
      filePath: req.file.path,
      title,
      description: description || '',
      courseCode,
      faculty: faculty || req.user.faculty,
      programme: programme || req.user.programme,
      category: category || 'resource',
    });

    await resource.save();

    res.status(201).json({
      message: 'Resource uploaded successfully',
      resource: {
        id: resource._id,
        fileName: resource.originalName,
        title: resource.title,
        uploadedBy: req.user.id,
        uploadedAt: resource.createdAt,
      },
    });
  } catch (error) {
    if (req.file && req.file.path) {
      deleteFile(req.file.path);
    }
    console.error('Upload resource error:', error);
    res.status(500).json({ message: 'Error uploading resource', error: error.message });
  }
};

exports.listResources = async (req, res) => {
  try {
    const { category, course, faculty, programme, search, sortBy = '-createdAt', limit = 20, page = 1 } = req.query;

    const query = { isActive: true, isDeleted: false };

    if (faculty) {
      query.faculty = faculty;
    }

    if (programme) {
      query.programme = programme;
    }

    if (category) {
      query.category = category;
    }

    if (course) {
      query.courseCode = course;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { courseCode: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (page - 1) * limit;

    const resources = await SharedResource.find(query)
      .populate('lecturer', 'firstName lastName email department')
      .sort(sortBy)
      .skip(skip)
      .limit(parseInt(limit))
      .select('-filePath');

    const total = await SharedResource.countDocuments(query);

    res.json({
      resources,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('List resources error:', error);
    res.status(500).json({ message: 'Error listing resources', error: error.message });
  }
};

exports.getResourceDetails = async (req, res) => {
  try {
    const { resourceId } = req.params;

    const resource = await SharedResource.findById(resourceId)
      .populate('lecturer', 'firstName lastName email department faculty programme')
      .populate('importedBy.userId', 'firstName lastName email');

    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    res.json(resource);
  } catch (error) {
    console.error('Get resource details error:', error);
    res.status(500).json({ message: 'Error fetching resource details', error: error.message });
  }
};

exports.suggestResources = async (req, res) => {
  try {
    const { search, faculty, programme, course, category, limit = 5 } = req.query;

    const query = { isActive: true, isDeleted: false };

    if (faculty) {
      query.faculty = faculty;
    }

    if (programme) {
      query.programme = programme;
    }

    if (category) {
      query.category = category;
    }

    if (course) {
      query.courseCode = course;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { courseCode: { $regex: search, $options: 'i' } },
      ];
    }

    const suggestions = await SharedResource.find(query)
      .populate('lecturer', 'firstName lastName department faculty programme')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit, 10));

    res.json({ suggestions });
  } catch (error) {
    console.error('Suggest resources error:', error);
    res.status(500).json({ message: 'Error fetching suggestions', error: error.message });
  }
};

exports.getLecturerProfile = async (req, res) => {
  try {
    const { lecturerId } = req.params;

    const lecturer = await User.findById(lecturerId).select(
      'surname firstName lastName email department faculty programme bio profilePicture role'
    );

    if (!lecturer || lecturer.role !== 'lecturer') {
      return res.status(404).json({ message: 'Lecturer profile not found' });
    }

    const resources = await SharedResource.find({
      lecturer: lecturerId,
      isActive: true,
      isDeleted: false,
    })
      .sort({ createdAt: -1 })
      .select('-filePath');

    res.json({ lecturer, resources });
  } catch (error) {
    console.error('Get lecturer profile error:', error);
    res.status(500).json({ message: 'Error fetching lecturer profile', error: error.message });
  }
};

exports.downloadResource = async (req, res) => {
  try {
    const { resourceId } = req.params;

    const resource = await SharedResource.findById(resourceId);

    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    if (!fs.existsSync(resource.filePath)) {
      return res.status(404).json({ message: 'File not found on server' });
    }

    // Update download count
    resource.downloads += 1;
    await resource.save();

    res.download(resource.filePath, resource.originalName);
  } catch (error) {
    console.error('Download resource error:', error);
    res.status(500).json({ message: 'Error downloading resource', error: error.message });
  }
};

exports.importResource = async (req, res) => {
  try {
    const { resourceId } = req.params;

    const resource = await SharedResource.findById(resourceId);

    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    // Check if student has already imported this resource
    const alreadyImported = resource.importedBy.some(
      imp => imp.userId.toString() === req.user.id
    );

    if (alreadyImported) {
      return res.status(400).json({ message: 'Resource already imported' });
    }

    // Check storage
    const canImport = await canUploadFile(req.user.id, resource.fileSize);
    if (!canImport) {
      return res.status(413).json({ message: 'Storage limit exceeded' });
    }

    // Create a copy of the file in user's drive
    const fileName = generateFileName(resource.originalName);
    const uploadDir = path.join(__dirname, '../../', process.env.UPLOAD_DIR || './uploads');
    const newFilePath = path.join(uploadDir, fileName);

    // Copy file
    fs.copyFileSync(resource.filePath, newFilePath);

    // Create file record in user's drive
    const fileRecord = new File({
      owner: req.user.id,
      fileName,
      originalName: resource.originalName,
      fileSize: resource.fileSize,
      fileType: resource.fileType,
      mimeType: resource.mimeType,
      filePath: newFilePath,
      category: getFileCategory(resource.mimeType),
      description: `Imported from: ${resource.title}`,
      tags: ['imported', resource.courseCode],
    });

    await fileRecord.save();

    // Update user storage
    await updateUserStorageUsed(req.user.id, resource.fileSize);

    // Add to imported list
    resource.importedBy.push({ userId: req.user.id });
    await resource.save();

    res.json({
      message: 'Resource imported successfully',
      file: {
        id: fileRecord._id,
        fileName: fileRecord.originalName,
        size: fileRecord.fileSize,
      },
    });
  } catch (error) {
    console.error('Import resource error:', error);
    res.status(500).json({ message: 'Error importing resource', error: error.message });
  }
};

exports.deleteResource = async (req, res) => {
  try {
    const { resourceId } = req.params;

    const resource = await SharedResource.findById(resourceId);

    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    // Only the user who uploaded can delete
    if (resource.lecturer.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only the uploader can delete this resource' });
    }

    // Delete physical file
    deleteFile(resource.filePath);

    // Delete resource
    await SharedResource.findByIdAndDelete(resourceId);

    res.json({ message: 'Resource deleted successfully' });
  } catch (error) {
    console.error('Delete resource error:', error);
    res.status(500).json({ message: 'Error deleting resource', error: error.message });
  }
};

// Get search suggestions based on programme activities (recently accessed/downloaded resources)
exports.getSuggestions = async (req, res) => {
  try {
    const { programme } = req.query;
    const userProgramme = programme || req.user?.programme;

    if (!userProgramme) {
      return res.json({ suggestions: [] });
    }

    // Get recently accessed/downloaded resources in the same programme
    const suggestions = await SharedResource.find({
      programme: userProgramme,
      isActive: true,
      isDeleted: false,
    })
      .populate('lecturer', 'firstName lastName department')
      .sort({ downloads: -1, createdAt: -1 })
      .limit(5)
      .select('-filePath');

    res.json({ suggestions });
  } catch (error) {
    console.error('Get suggestions error:', error);
    res.status(500).json({ message: 'Error getting suggestions', error: error.message });
  }
};

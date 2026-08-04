import { createRepository } from './factory';

class StudyGroupsRepository {
  constructor() {
    this.repository = createRepository('study_groups');
    this.membersRepository = createRepository('study_group_members');
    this.progressRepository = createRepository('lesson_progress');
  }

  async getAll() {
    return this.repository.findAll();
  }

  async getById(id) {
    const group = await this.repository.findById(id);
    if (!group) return null;

    // Get members
    const members = await this.membersRepository.findAll();
    group.members = members.filter(m => m.group_id === id);

    // Get progress
    const progress = await this.progressRepository.findAll();
    group.lesson_progress = progress
      .filter(p => p.group_id === id)
      .reduce((acc, p) => {
        acc[p.lesson_id] = acc[p.lesson_id] || [];
        acc[p.lesson_id].push(p.member_id);
        return acc;
      }, {});

    return group;
  }

  async create(group) {
    return this.repository.create({
      book_id: group.bookId,
      owner_name: group.ownerName,
      owner_email: group.ownerEmail,
      objective: group.objective,
      is_public: group.isPublic
    });
  }

  async addMember(groupId, member) {
    return this.membersRepository.create({
      group_id: groupId,
      name: member.name,
      phone: member.phone
    });
  }

  async markLessonCompleted(groupId, lessonId, memberId) {
    return this.progressRepository.create({
      group_id: groupId,
      lesson_id: lessonId,
      member_id: memberId,
      completed_at: new Date().toISOString()
    });
  }

  async delete(id) {
    // Delete all related records first
    const members = await this.membersRepository.findAll();
    const memberIds = members
      .filter(m => m.group_id === id)
      .map(m => m.id);

    await Promise.all([
      ...memberIds.map(memberId => this.membersRepository.delete(memberId)),
      this.repository.delete(id)
    ]);

    return true;
  }
}

export const studyGroupsRepository = new StudyGroupsRepository();
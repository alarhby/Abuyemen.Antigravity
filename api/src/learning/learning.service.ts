import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LearningScraperService } from './learning-scraper.service';

@Injectable()
export class LearningService {
  private readonly logger = new Logger(LearningService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly scraper: LearningScraperService,
  ) {}

  // ==================== SCHOLARSHIPS ====================

  async getScholarships(params: {
    page?: number;
    limit?: number;
    search?: string;
    country?: string;
    degree?: string;
    funding?: string;
    lang?: string;
  }) {
    const page = params.page || 1;
    const limit = params.limit || 20;
    const skip = (page - 1) * limit;

    const where: any = {
      isActive: true,
    };

    if (params.search) {
      where.OR = [
        { titleEn: { contains: params.search, mode: 'insensitive' } },
        { titleAr: { contains: params.search, mode: 'insensitive' } },
        { descriptionEn: { contains: params.search, mode: 'insensitive' } },
        { descriptionAr: { contains: params.search, mode: 'insensitive' } },
        { countryEn: { contains: params.search, mode: 'insensitive' } },
        { countryAr: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    if (params.country) {
      where.AND = [
        ...(where.AND || []),
        {
          OR: [
            { countryEn: { contains: params.country, mode: 'insensitive' } },
            { countryAr: { contains: params.country, mode: 'insensitive' } },
          ],
        },
      ];
    }

    if (params.degree) {
      where.AND = [
        ...(where.AND || []),
        {
          OR: [
            { degreeEn: { contains: params.degree, mode: 'insensitive' } },
            { degreeAr: { contains: params.degree, mode: 'insensitive' } },
          ],
        },
      ];
    }

    if (params.funding) {
      where.AND = [
        ...(where.AND || []),
        {
          OR: [
            { fundingEn: { contains: params.funding, mode: 'insensitive' } },
            { fundingAr: { contains: params.funding, mode: 'insensitive' } },
          ],
        },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.scholarship.findMany({
        where,
        orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
        skip,
        take: limit,
        include: {
          _count: {
            select: { requests: true },
          },
        },
      }),
      this.prisma.scholarship.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  async getScholarshipById(id: string) {
    const scholarship = await this.prisma.scholarship.findUnique({
      where: { id },
      include: {
        _count: {
          select: { requests: true },
        },
      },
    });

    if (!scholarship) {
      throw new NotFoundException('Scholarship not found');
    }

    // Increment view count
    await this.prisma.scholarship.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });

    return scholarship;
  }

  async createFromUrl(url: string) {
    // Check if already exists
    const existing = await this.prisma.scholarship.findUnique({
      where: { sourceUrl: url },
    });

    if (existing) {
      this.logger.warn(`Scholarship already exists for URL: ${url}`);
      return existing;
    }

    // Scrape data
    const scraped = await this.scraper.scrapeScholarship(url);

    // Translate basic fields to Arabic
    this.logger.log('Translating scholarship content to Arabic...');
    const [titleAr, countryAr, fundingAr, nationalityAr, degreeAr] =
      await Promise.all([
        this.scraper.translateText(scraped.titleEn),
        this.scraper.translateText(scraped.countryEn),
        this.scraper.translateText(scraped.fundingEn),
        this.scraper.translateText(scraped.nationalityEn),
        this.scraper.translateText(scraped.degreeEn),
      ]);

    // Translate structured sections
    this.logger.log('Translating structured content sections...');
    const [overviewAr, benefitsAr, eligibilityAr, documentsAr, howToApplyAr, faqAr] =
      await Promise.all([
        this.scraper.translateText(scraped.overviewEn),
        this.scraper.translateText(scraped.benefitsEn),
        this.scraper.translateText(scraped.eligibilityEn),
        this.scraper.translateText(scraped.documentsEn),
        this.scraper.translateText(scraped.howToApplyEn),
        this.scraper.translateText(scraped.faqEn),
      ]);

    // Save to database
    const scholarship = await this.prisma.scholarship.create({
      data: {
        titleEn: scraped.titleEn,
        titleAr,
        countryEn: scraped.countryEn,
        countryAr,
        fundingEn: scraped.fundingEn,
        fundingAr,
        nationalityEn: scraped.nationalityEn,
        nationalityAr,
        degreeEn: scraped.degreeEn,
        degreeAr,
        overviewEn: scraped.overviewEn,
        overviewAr,
        benefitsEn: scraped.benefitsEn,
        benefitsAr,
        eligibilityEn: scraped.eligibilityEn,
        eligibilityAr,
        documentsEn: scraped.documentsEn,
        documentsAr,
        howToApplyEn: scraped.howToApplyEn,
        howToApplyAr,
        faqEn: scraped.faqEn,
        faqAr,
        descriptionEn: scraped.overviewEn,
        descriptionAr: overviewAr,
        imageUrl: scraped.imageUrl,
        sourceUrl: url,
        applyUrl: scraped.applyUrl,
        deadline: scraped.deadline,
      },
    });

    this.logger.log(`Created scholarship: ${scholarship.titleEn} (${scholarship.id})`);
    return scholarship;
  }

  async update(id: string, data: any) {
    const scholarship = await this.prisma.scholarship.findUnique({ where: { id } });
    if (!scholarship) throw new NotFoundException('Scholarship not found');

    return this.prisma.scholarship.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    const scholarship = await this.prisma.scholarship.findUnique({ where: { id } });
    if (!scholarship) throw new NotFoundException('Scholarship not found');

    return this.prisma.scholarship.delete({ where: { id } });
  }

  async toggleActive(id: string, isActive: boolean) {
    return this.prisma.scholarship.update({
      where: { id },
      data: { isActive },
    });
  }

  async toggleFeatured(id: string, isFeatured: boolean) {
    return this.prisma.scholarship.update({
      where: { id },
      data: { isFeatured },
    });
  }

  // ==================== ADMIN ====================

  async getAdminList() {
    return this.prisma.scholarship.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { requests: true },
        },
      },
    });
  }

  async getStats() {
    const [total, active, featured, totalRequests, pendingRequests] =
      await Promise.all([
        this.prisma.scholarship.count(),
        this.prisma.scholarship.count({ where: { isActive: true } }),
        this.prisma.scholarship.count({ where: { isFeatured: true } }),
        this.prisma.scholarshipRequest.count(),
        this.prisma.scholarshipRequest.count({ where: { status: 'PENDING' } }),
      ]);

    return {
      total,
      active,
      featured,
      totalRequests,
      pendingRequests,
    };
  }

  // ==================== REQUESTS (Apply-for-me) ====================

  async createRequest(
    scholarshipId: string,
    data: { userName: string; userPhone: string; userEmail?: string; message?: string },
  ) {
    const scholarship = await this.prisma.scholarship.findUnique({
      where: { id: scholarshipId },
    });
    if (!scholarship) throw new NotFoundException('Scholarship not found');

    return this.prisma.scholarshipRequest.create({
      data: {
        scholarshipId,
        ...data,
      },
      include: {
        scholarship: {
          select: { titleEn: true, titleAr: true },
        },
      },
    });
  }

  async getRequests(status?: string) {
    const where = status ? { status } : {};
    return this.prisma.scholarshipRequest.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        scholarship: {
          select: { id: true, titleEn: true, titleAr: true, countryEn: true },
        },
      },
    });
  }

  async updateRequestStatus(id: string, status: string, adminNotes?: string) {
    return this.prisma.scholarshipRequest.update({
      where: { id },
      data: { status, ...(adminNotes !== undefined ? { adminNotes } : {}) },
    });
  }
}

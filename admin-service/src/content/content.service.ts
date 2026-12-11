import { Injectable } from '@nestjs/common';
import { SeoService } from '../seo/seo.service';

@Injectable()
export class ContentService {
  constructor(private readonly seoService: SeoService) {}

  async getBlogs() {
    try {
      const blogs = await this.seoService.findAll();
      return { success: true, data: blogs };
    } catch (error: any) {
      return { success: true, data: [] };
    }
  }

  async createBlog(data: any) {
    const blog = await this.seoService.create(data);
    return { success: true, data: blog };
  }

  async deleteBlog(id: string) {
    await this.seoService.remove(id);
    return { success: true, message: 'Deleted' };
  }
}


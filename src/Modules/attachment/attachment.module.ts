import { SequelizeModule } from "@nestjs/sequelize";
import { Attachment } from "./attachment.entity";
import { AttachmentService } from "./attachment.v2.service";
import { Module } from "@nestjs/common";


@Module({
  imports: [SequelizeModule.forFeature([Attachment])],
  providers: [AttachmentService],
  exports: [AttachmentService], // WAJIB agar module lain bisa pakai
})
export class AttachmentModule {}
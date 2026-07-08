import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdateConfigDto {
    @IsOptional() @IsString() telegramToken?: string;
    @IsOptional() @IsString() telegramChatId?: string;
    @IsOptional() @IsNumber() tahunAnggaran?: number;
    @IsOptional() @IsBoolean() isActive?: boolean;
    @IsOptional() @IsNumber() minPagu?: number;
    @IsOptional() @IsNumber() maxPagu?: number;
}

export class AddScheduleDto {
    @IsString() time: string;
}

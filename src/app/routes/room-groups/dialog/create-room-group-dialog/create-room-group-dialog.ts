import { Component, computed, inject, signal } from '@angular/core';
import {
    form,
    required,
    validate,
    min,
    FormField,
    submit,
} from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { HotToastService } from '@ngxpert/hot-toast';
import { firstValueFrom } from 'rxjs';
import { CreateRoomGroupItem } from 'src/app/core/models/room-groups';
import { RoomGroupData } from 'src/app/core/services/room-group';

@Component({
    imports: [
        MatButtonModule,
        MatDialogModule,
        MatInputModule,
        MatProgressBarModule,
        MatSelectModule,
        FormField,
    ],
    selector: 'app-create-room-group-dialog',
    styleUrl: './create-room-group-dialog.scss',
    templateUrl: './create-room-group-dialog.html',
})
export class CreateRoomGroupDialog {
    readonly dialogRef = inject(
        MatDialogRef<CreateRoomGroupDialog, CreateRoomGroupItem | undefined>
    );
    readonly roomGroupApi = inject(RoomGroupData);
    readonly toast = inject(HotToastService);
    model = signal<CreateRoomGroupItem>({
        type: 'FLOOR',
        code: '',
        name: '',
        sortOrder: 0,
    });

    normalizedPayload = computed(() => {
        const current = this.model();
        return {
            ...current,
            code: current.code.trim(),
            name: current.name.trim(),
        };
    });

    createRoomGroupForm = form(this.model, (path) => {
        required(path.type, { message: '类型为必选项' });
        validate(path.type, ({ value }) => {
            const current = value();
            return current === 'FLOOR' || current === 'ZONE'
                ? undefined
                : { kind: 'invalidType', message: '类型只能是FLOOR或者ZONE' };
        });

        required(path.code, { message: '编码为必填项' });
        validate(path.code, ({ value }) => {
            return value().trim().length > 0
                ? undefined
                : { kind: 'blankCode', message: '名称不能为空白字符' };
        });

        required(path.name, { message: '名字为必填项' });
        validate(path.name, ({ value }) => {
            return value().trim().length > 0
                ? undefined
                : { kind: 'blankName', message: '名字不能为空白字符' };
        });

        required(path.sortOrder, { message: '排序号为必填项' });
        min(path.sortOrder, 0, { message: '排序号不能小于0' });
        validate(path.sortOrder, ({ value }) => {
            return Number.isInteger(value())
                ? undefined
                : { kind: 'stepNotInteger', message: '排序号必须是自然数' };
        });
    });

    onCancel() {
        this.dialogRef.close(undefined);
    }

    onSubmit(event: Event) {
        event.preventDefault();
        submit(this.createRoomGroupForm, async () => {
            const payload = this.normalizedPayload();
            const res = await firstValueFrom(this.roomGroupApi.create(payload));
            if (res.status === 200) {
                this.toast.info('创建房间分组成功');
                this.dialogRef.close(res.data);
            } else {
                this.toast.error('创建房间分组失败，请稍后再试');
            }
        });
    }
}

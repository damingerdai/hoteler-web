import { Component, inject, signal } from '@angular/core';
import {
    disabled,
    form,
    FormField,
    required,
    validate,
    min,
    submit,
} from '@angular/forms/signals';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import {
    MAT_DIALOG_DATA,
    MatDialogModule,
    MatDialogRef,
} from '@angular/material/dialog';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { HotToastService } from '@ngxpert/hot-toast';
import { firstValueFrom } from 'rxjs';
import {
    RoomGroupType,
    UpdateRoomGroupItem,
} from 'src/app/core/models/room-groups';
import { RoomGroupData } from 'src/app/core/services/room-group';

interface UpdateRoomGroupDialogData extends UpdateRoomGroupItem {
    type: RoomGroupType;
    code: string;
}

@Component({
    imports: [
        MatButtonModule,
        MatCheckboxModule,
        MatDialogModule,
        MatInputModule,
        MatProgressSpinnerModule,
        MatSelectModule,
        FormField,
    ],
    selector: 'app-update-room-group-dialog',
    styleUrl: './update-room-group-dialog.scss',
    templateUrl: './update-room-group-dialog.html',
})
export class UpdateRoomGroupDialog {
    readonly dialogRef = inject(
        MatDialogRef<
            UpdateRoomGroupDialog,
            UpdateRoomGroupDialogData | undefined
        >
    );
    private readonly initialData = inject<
        UpdateRoomGroupDialogData | undefined
    >(MAT_DIALOG_DATA, { optional: true });
    readonly roomGroupApi = inject(RoomGroupData);
    readonly toast = inject(HotToastService);
    model = signal<UpdateRoomGroupDialogData>({
        type: this.initialData?.type ?? 'FLOOR',
        code: this.initialData?.code ?? '',
        groupId: this.initialData?.groupId ?? '',
        name: this.initialData?.name ?? '',
        sortOrder: this.initialData?.sortOrder ?? 0,
        active: this.initialData?.active ?? false,
    });

    updateRoomGroupForm = form(this.model, (path) => {
        disabled(path.type);
        disabled(path.code);
        disabled(path.groupId);
        required(path.name, { message: '名称为必填项' });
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
        validate(path.active, ({ value }) => {
            return typeof value() === 'boolean'
                ? undefined
                : { kind: 'invalidActive', message: '是否启用必须是布尔值' };
        });
    });
    onCancel() {
        this.dialogRef.close(undefined);
    }

    onSubmit(event: Event) {
        event.preventDefault();
        return submit(this.updateRoomGroupForm, async () => {
            const { groupId, name, sortOrder, active } = this.model();
            const payload = { groupId, name: name.trim(), sortOrder, active };
            try {
                const res = await firstValueFrom(
                    this.roomGroupApi.update(payload)
                );
                if (res.status === 200) {
                    this.toast.info('修改房间分组成功');
                    this.dialogRef.close({ ...this.model(), ...payload });
                } else {
                    this.toast.error('修改房间分组失败，请稍后再试');
                }
            } catch {
                this.toast.error('修改房间分组失败，请稍后再试');
            }
        });
    }
}
